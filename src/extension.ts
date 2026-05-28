import * as vscode from 'vscode';
import { checkForUpdate, openChangelog, OPEN_CHANGELOG_COMMAND } from './updateNotifier';

export function activate(context: vscode.ExtensionContext) {
	// Fire-and-forget: don't block activation on the update check.
	void checkForUpdate(context);

	context.subscriptions.push(
		vscode.commands.registerCommand(OPEN_CHANGELOG_COMMAND, () => openChangelog(context)),
	);
}

export function deactivate() {}
