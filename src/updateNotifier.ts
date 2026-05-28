import * as vscode from 'vscode';
import { ChangeLevel, shouldNotify } from './versionGate';

const STATE_KEY = 'lastNotifiedVersion';
export const OPEN_CHANGELOG_COMMAND = 'updateNotification.openChangelog';

/**
 * Run once on activation. Compares the running version against the last one we
 * notified about (persisted in globalState, so it's shared across all windows
 * and survives restarts).
 *
 *   stored == none     → fresh install: store silently, never notify
 *   stored == current  → reload/restart: silent
 *   current  > stored  → update: store, then notify if the bump clears the threshold
 *   current  < stored  → downgrade: store, stay silent
 *
 * GOTCHA — multi-window race: globalState is shared but writes are not atomic.
 * If two windows reopen right after an update, both can read the old version
 * before either writes the new one, so both notify. VS Code usually has a
 * single window "win" the update, but it isn't guaranteed. For a once-only
 * toast this double-fire is cosmetic; if you were doing something expensive or
 * irreversible here, you'd need a real lock (e.g. an atomic file). We accept it
 * and document it rather than over-engineer.
 */
export async function checkForUpdate(context: vscode.ExtensionContext): Promise<void> {
	const currentVersion: string = context.extension.packageJSON.version;
	const lastVersion = context.globalState.get<string>(STATE_KEY);

	// First install — record the version, say nothing.
	if (!lastVersion) {
		await context.globalState.update(STATE_KEY, currentVersion);
		return;
	}

	if (lastVersion === currentVersion) {
		return;
	}

	// Record immediately, before the (awaited) toast, so a reload mid-toast
	// doesn't notify twice.
	await context.globalState.update(STATE_KEY, currentVersion);

	const threshold = vscode.workspace
		.getConfiguration('updateNotification')
		.get<ChangeLevel>('notifyOn', 'patch');

	if (!shouldNotify(lastVersion, currentVersion, threshold)) {
		return;
	}

	const action = await vscode.window.showInformationMessage(
		`Update Notification Example updated to v${currentVersion}`,
		"What's New",
	);

	if (action === "What's New") {
		await openChangelog(context);
	}
}

/** Open the bundled CHANGELOG.md in VS Code's built-in Markdown preview */
export async function openChangelog(context: vscode.ExtensionContext): Promise<void> {
	const changelogUri = vscode.Uri.joinPath(context.extensionUri, 'CHANGELOG.md');
	await vscode.commands.executeCommand('markdown.showPreview', changelogUri);
}
