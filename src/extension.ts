import * as vscode from 'vscode';
import * as cp from 'child_process';
import * as path from 'path';

let extensionContext: vscode.ExtensionContext;

export function activate(context: vscode.ExtensionContext) {
    extensionContext = context;
    console.log('Congratulations, your extension "vscode-audio-alerts" is now active!');

    // Register simple command for testing
    let disposable = vscode.commands.registerCommand('vscode-audio-alerts.helloWorld', () => {
        vscode.window.showInformationMessage('Hello World from VS Code Audio Alerts!');
    });
    context.subscriptions.push(disposable);

    // Watch tasks ending
    context.subscriptions.push(vscode.tasks.onDidEndTaskProcess((e) => {
        const config = vscode.workspace.getConfiguration('audioAlerts');
        if (!config.get('enabled')) return;

        if (e.exitCode === 0 && config.get('playOn.success')) {
            playAudio('7crore.wav');
        } else if (e.exitCode !== 0 && config.get('playOn.error')) {
            playAudio('faaah.wav');
        }
    }));

    // Watch terminal shell commands ending
    context.subscriptions.push(vscode.window.onDidEndTerminalShellExecution((e) => {
        const config = vscode.workspace.getConfiguration('audioAlerts');
        if (!config.get('enabled')) return;

        if (e.exitCode === 0 && config.get('playOn.success')) {
            playAudio('7crore.wav');
        } else if (e.exitCode !== undefined && e.exitCode !== 0 && config.get('playOn.error')) {
            playAudio('faaah.wav');
        }
    }));

    // Watch terminal opening
    context.subscriptions.push(vscode.window.onDidOpenTerminal(() => {
        const config = vscode.workspace.getConfiguration('audioAlerts');
        if (config.get('enabled') && config.get('playOn.terminalOpen')) {
            playAudio('hello.wav');
        }
    }));

    // Watch terminal closing
    context.subscriptions.push(vscode.window.onDidCloseTerminal(() => {
        const config = vscode.workspace.getConfiguration('audioAlerts');
        if (config.get('enabled') && config.get('playOn.terminalClose')) {
            playAudio('magar_kyu.wav');
        }
    }));
}

function playAudio(filename: string) {
    if (!extensionContext) return;

    // Resolve path to bundled audio files inside the extension's `assets/` directory
    const audioPath = vscode.Uri.file(path.join(extensionContext.extensionPath, 'assets', filename)).fsPath;

    let command = '';

    // Choose the appropriate CLI command based on the OS
    switch (process.platform) {
        case 'win32':
            command = `powershell -c (New-Object Media.SoundPlayer '${audioPath}').PlaySync()`;
            break;
        case 'darwin':
            command = `afplay '${audioPath}'`;
            break;
        case 'linux':
            // Try paplay first, fallback to aplay
            command = `paplay '${audioPath}' || aplay '${audioPath}'`;
            break;
        default:
            console.error('OS not supported for audio playback.');
            return;
    }

    cp.exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error playing audio: ${error.message}`);
        }
    });
}

export function deactivate() { }
