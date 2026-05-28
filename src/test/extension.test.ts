import * as assert from 'assert';
import * as vscode from 'vscode';

const EXTENSION_ID = 'frehu.update-notification-example';

suite('Update Notification (host)', () => {
	suiteSetup(async () => {
		const ext = vscode.extensions.getExtension(EXTENSION_ID);
		assert.ok(ext, `extension ${EXTENSION_ID} not found`);
		await ext.activate();
	});

	test('openChangelog command is registered', async () => {
		const commands = await vscode.commands.getCommands(true);
		assert.ok(commands.includes('updateNotification.openChangelog'));
	});

	test('opening the changelog does not throw', async () => {
		await vscode.commands.executeCommand('updateNotification.openChangelog');
	});
});
