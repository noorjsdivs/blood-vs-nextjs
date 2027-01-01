// Opens a file at a line when the film's camera asks for it. Only on this computer.
const vscode = require("vscode"), http = require("http"), path = require("path");
exports.activate = () => {
  const root = () => vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
  http.createServer((q, a) => {
    let text = ""; q.on("data", (d) => (text += d)).on("end", async () => {
      try {
        const m = JSON.parse(text || "{}");
        if (m.command) await vscode.commands.executeCommand(m.command, ...(m.args ?? []));
        if (m.file) {
          const doc = await vscode.workspace.openTextDocument(path.join(root(), m.file)), ed = await vscode.window.showTextDocument(doc, { preview: false });
          const at = new vscode.Position(Math.max(0, m.line - 1), 0);
          ed.selection = new vscode.Selection(at, at);
          ed.revealRange(new vscode.Range(at, at), vscode.TextEditorRevealType.AtTop);
        }
        a.end(JSON.stringify({ root: root() }));
      } catch (e) { a.statusCode = 500; a.end(String(e)); }
    });
  }).listen(Number(process.env.FILM_PORT), "127.0.0.1");
};
