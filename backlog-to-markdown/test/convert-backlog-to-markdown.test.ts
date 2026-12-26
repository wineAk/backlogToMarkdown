import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { convertBacklogToMarkdown as convert } from "../app/utils/convert-backlog-to-markdown.ts";

describe("convertBacklogToMarkdown: 行単位の記法", () => {
  const cases: [string, string, string][] = [
    ["空文字", "", ""],
    ["通常の文章", "こんにちは", "こんにちは"],
    ["改行コードの統一", "a\r\nb\rc", "a\nb\nc"],
    ["見出し1", "* 見出し ", "# 見出し"],
    ["見出し3", "*** 見出し", "### 見出し"],
    ["箇条書き", "- a\n-- b\n--- c", "- a\n    - b\n        - c"],
    ["番号付き箇条書き", "+ a\n++ b", "1. a\n    1. b"],
    ["太字", "''太字''", "**太字**"],
    ["斜体", "'''斜体'''", "*斜体*"],
    ["打ち消し", "%%削除%%", "~~削除~~"],
    ["改行マクロ", "a&br;b", "a<br>b"],
    ["目次", "#contents", "[toc]"],
    ["リンク(>)", "[[例>https://example.com]]", "[例](https://example.com)"],
    ["リンク(:)", "[[例:https://example.com]]", "[例](https://example.com)"],
    ["画像(URL)", "#image(https://example.com/a.png)", "![](https://example.com/a.png)"],
    ["サムネイル(URL)", "#thumbnail(https://example.com/a.png)", "![](https://example.com/a.png)"],
    ["画像(ファイル名)", "#image(a.png)", "![][a.png]"],
  ];
  for (const [name, input, expected] of cases) {
    test(name, () => assert.equal(convert(input), expected));
  }
});

describe("convertBacklogToMarkdown: テーブル", () => {
  test("|h の行をヘッダーにする", () => {
    assert.equal(convert("|a|b|h\n|1|2|"), "\n| a | b |\n| --- | --- |\n| 1 | 2 |");
  });

  test("ヘッダー指定が無い場合は空ヘッダーを付ける", () => {
    assert.equal(convert("|1|2|"), "\n|  |  |\n| --- | --- |\n| 1 | 2 |");
  });

  test("列数をそろえ、セル先頭の ~ を取り除く", () => {
    assert.equal(convert("|~a|b|h\n|1|"), "\n| a | b |\n| --- | --- |\n| 1 |  |");
  });
});

describe("convertBacklogToMarkdown: ブロック", () => {
  test("コードブロック内は変換しない", () => {
    assert.equal(convert("{code}\n* a\n''b''\n{/code}"), "\n```\n* a\n''b''\n```\n");
  });

  test("インラインコード内は変換しない", () => {
    assert.equal(convert("x {code} ''a'' {/code} y"), "x `''a''` y");
  });

  test("引用内の記法も変換する", () => {
    assert.equal(convert("{quote}\n''a''\n\nb\n{/quote}"), "> **a**\n>\n> b");
  });

  test("複数の引用", () => {
    assert.equal(convert("{quote}a{/quote}\n{quote}b{/quote}"), "> a\n> b");
  });
});
