const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());
app.use(express.static(__dirname));

let users = {};
const filePath = "./users.json";

if (fs.existsSync(filePath)) {
  users = JSON.parse(fs.readFileSync(filePath));
}

function saveUsers() {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

// 共通PASS
const COMMON_PASS = "nisidanokonetakarasukou";

app.post("/common", (req, res) => {
  if (req.body.pass === COMMON_PASS) {
    res.json({ ok: true });
  } else {
    res.json({ ok: false });
  }
});

// サインアップ（ログイン状態も付与）
app.post("/register", (req, res) => {
  const { email, password } = req.body;

  if (users[email]) {
    return res.json({ ok: false, message: "既に登録済み" });
  }

  users[email] = password;
  saveUsers();

  // 👉 cookie設定でログイン状態付与
  res.setHeader("Set-Cookie", `user=${email}; Path=/`);
  res.json({ ok: true });
});

// ログイン
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (users[email] && users[email] === password) {

    // 👉 ログ追加
    const log = `${email} がログインしました (${new Date().toLocaleString()})`;
    loginLogs.push(log);

    console.log(log); // ターミナルにも出る

    res.setHeader("Set-Cookie", `user=${email}; Path=/`);
    return res.json({ ok: true });
  }

  res.json({ ok: false });
});

// ログイン状態チェック
app.get("/me", (req, res) => {
  const cookie = req.headers.cookie;

  if (!cookie) return res.json({ loggedIn: false });

  const user = cookie.split("user=")[1];

  if (user && users[user]) {
    return res.json({ loggedIn: true, email: user });
  }

  res.json({ loggedIn: false });
});

// homeガード
app.get("/home.html", (req, res) => {
  const cookie = req.headers.cookie;

  if (!cookie || !cookie.includes("user=")) {
    return res.redirect("/");
  }

  res.sendFile(__dirname + "/home.html");
});

app.listen(3000, () => {
  console.log("http://localhost:3000");
});
let loginLogs = [];
app.get("/logs", (req, res) => {
  res.json(loginLogs);
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("running");
});
