import type { RunResult } from "./runner";

export type StepMode = "console" | "dom";

export interface Step {
  id: number;
  title: string;
  /** 学ぶ内容の説明。\n で改行、空行で段落区切り。 */
  intro: string;
  /** このステップでやること（短い指示）。 */
  task: string;
  /** つまずいたとき用のヒント。 */
  hint: string;
  /** エディタに最初から入っているコード。 */
  starterCode: string;
  /** console 出力か、画面（DOM）への表示か。 */
  mode: StepMode;
  /** 合格判定。ゆるめにして前進を妨げない。 */
  validate: (result: RunResult, code: string) => boolean;
}

const hasOutput = (result: RunResult): boolean =>
  result.lines.some((line) => line.text.trim().length > 0);

const joinedOutput = (result: RunResult): string =>
  result.lines.map((line) => line.text).join("\n");

export const steps: Step[] = [
  {
    id: 1,
    title: "コードを動かしてみよう",
    intro:
      "プログラミングは、コンピューターに「やってほしいこと」を文章で伝えることです。\n\nまずは画面に文字を出す命令 console.log（コンソール・ログ）を動かしてみましょう。カッコの中に書いた文字が、右の「結果」に表示されます。",
    task: "「実行する」ボタンを押して、結果に文字が出ることを確かめましょう。文字を好きな言葉に変えてもOKです。",
    hint: 'console.log("...") のダブルクォーテーション " " の中を書き換えると、表示される文字が変わります。',
    mode: "console",
    starterCode: `// 行のはじめが // の部分はメモ（コメント）です。実行されません。
// 下の命令で、画面に文字を出します。
console.log("はじめてのプログラミング！");
`,
    validate: (result) => hasOutput(result),
  },
  {
    id: 2,
    title: "変数に入れて覚えさせよう",
    intro:
      "「変数（へんすう）」は、データを入れておく名前つきの箱です。\n\nconst 名前 = 値; と書くと、その名前で値を覚えておけます。あとからその名前を使うと、中身を取り出せます。",
    task: "name の中身をあなたの好きな名前に変えて実行してみましょう。",
    hint: 'const name = "ここ" の " " の中を書き換えます。console.log(name) は箱の中身を表示します。',
    mode: "console",
    starterCode: `// name という箱に文字を入れる
const name = "ゆうき";

// 箱の中身を表示する
console.log(name);
`,
    validate: (result, code) =>
      /\b(const|let|var)\b/.test(code) && hasOutput(result),
  },
  {
    id: 3,
    title: "文字をつなげよう",
    intro:
      "文字どうしは + でつなげられます。\n\n例えば \"こんにちは\" + name のように書くと、決まった文字と変数の中身を組み合わせた、ひとつの文章を作れます。",
    task: "あいさつ文に name をつなげて、自分あての文章にしてみましょう。",
    hint: '"ようこそ、" + name + " さん！" のように、文字と変数を + でつなぎます。',
    mode: "console",
    starterCode: `const name = "ゆうき";

// 文字と変数を + でつなげる
console.log("ようこそ、" + name + " さん！");
`,
    validate: (result, code) => code.includes("+") && hasOutput(result),
  },
  {
    id: 4,
    title: "計算してみよう",
    intro:
      "コンピューターは計算が得意です。+ - * / で足し算・引き算・かけ算・わり算ができます（* がかけ算、/ がわり算）。\n\n計算の結果も変数に入れておけます。",
    task: "数字を変えて、自分のラッキーナンバーを計算してみましょう。",
    hint: "7 * 3 の数字を好きな数に変えてみましょう。結果は文字とつなげて表示できます。",
    mode: "console",
    starterCode: `// かけ算でラッキーナンバーを作る
const luckyNumber = 7 * 3;

console.log("きょうのラッキーナンバーは " + luckyNumber);
`,
    validate: (result) => /\d/.test(joinedOutput(result)),
  },
  {
    id: 5,
    title: "リスト（配列）を作ろう",
    intro:
      "たくさんの値をまとめて持ちたいときは「配列（はいれつ）」を使います。\n\n[ ] の中にカンマ区切りで並べます。これから作る占いの「結果の候補」を用意しましょう。.length で個数も分かります。",
    task: "占いの結果を好きに増やしたり書き換えたりして、実行してみましょう。",
    hint: '[ "大吉", "中吉" ] のように、" " で囲んだ文字をカンマ , で区切って並べます。',
    mode: "console",
    starterCode: `// 占いの結果の候補をリストにする
const fortunes = ["大吉", "中吉", "小吉", "末吉"];

console.log(fortunes);
console.log("候補の数: " + fortunes.length + " 個");
`,
    validate: (result, code) =>
      code.includes("[") && code.includes("]") && hasOutput(result),
  },
  {
    id: 6,
    title: "ランダムに選ぼう",
    intro:
      "占いには「運」が必要です。Math.random() は 0 以上 1 未満のランダムな数を返します。\n\nこれをリストの個数とかけ合わせ、Math.floor() で小数点以下を切り捨てると、配列の番号（0 から数えます）をランダムに選べます。",
    task: "そのまま実行してみましょう。押すたびに結果が変わればせいこうです！",
    hint: "fortunes[index] は、リストの index 番目を取り出すという意味です。番号は 0 から始まります。",
    mode: "console",
    starterCode: `const fortunes = ["大吉", "中吉", "小吉", "末吉"];

// 0 〜 (個数-1) のランダムな番号を作る
const index = Math.floor(Math.random() * fortunes.length);

// その番号の結果を取り出す
const result = fortunes[index];

console.log("きょうの運勢は… " + result + "！");
`,
    validate: (result, code) => code.includes("Math.random") && hasOutput(result),
  },
  {
    id: 7,
    title: "もし〜なら（条件分岐）",
    intro:
      "if（イフ）を使うと「もし○○なら△△する」という分かれ道を作れます。\n\nif ( 条件 ) { ... } else { ... } と書き、条件が正しいときは前のカッコ、そうでないときは else のカッコが実行されます。=== は「同じかどうか」を調べます。",
    task: "結果によってメッセージが変わるようにしてみましょう。実行を何度か押して、分かれ道を確かめます。",
    hint: 'result === "大吉" は「result が大吉と同じ？」という意味です。{ } の中に表示したい内容を書きます。',
    mode: "console",
    starterCode: `const fortunes = ["大吉", "中吉", "小吉", "末吉"];
const index = Math.floor(Math.random() * fortunes.length);
const result = fortunes[index];

console.log("きょうの運勢は… " + result + "！");

// もし大吉なら特別なメッセージを出す
if (result === "大吉") {
  console.log("ラッキーカラーは ゴールド ✨");
} else {
  console.log("ラッキーカラーは ブルー 💧");
}
`,
    validate: (result, code) => /\bif\b/.test(code) && hasOutput(result),
  },
  {
    id: 8,
    title: "自分だけの占いアプリを完成！",
    intro:
      "最後に、これまで学んだことを全部つなげて「動くアプリ」を作ります。\n\n画面に入力欄とボタンを置き、ボタンが押されたら占う——という仕組みです。addEventListener は「ボタンが押されたら、この処理をしてね」という予約です。\n\n右側に表示されたアプリのボタンを、実際に押して遊んでみましょう！",
    task: "「実行する」を押すと右にアプリが表示されます。名前を入れて「占う」ボタンを押してみましょう。結果の候補を増やすのもおすすめです。",
    hint: "コードはそのままでも動きます。fortunes のリストに自分で結果を足すと、占いの内容が増えます。",
    mode: "dom",
    starterCode: `// 占いの結果の候補（自由に増やしてOK）
const fortunes = ["大吉", "中吉", "小吉", "末吉", "超大吉"];

// 画面に入力欄・ボタン・結果の置き場所を作る
const app = document.getElementById("app");
app.innerHTML =
  "<h2>きょうの占い</h2>" +
  "<p>なまえを入れて、ボタンを押してね</p>" +
  '<input id="nameInput" placeholder="なまえ" />' +
  '<button id="goButton">占う</button>' +
  '<p id="resultText"></p>';

// ボタンが押されたときの処理を予約する
document.getElementById("goButton").addEventListener("click", function () {
  const name = document.getElementById("nameInput").value || "あなた";
  const index = Math.floor(Math.random() * fortunes.length);
  const result = fortunes[index];
  document.getElementById("resultText").textContent =
    name + " さんの運勢は… " + result + "！";
});
`,
    validate: (_result, code) =>
      code.includes("addEventListener") && code.includes("getElementById"),
  },
];
