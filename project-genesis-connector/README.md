# Project Genesis Connector

Custom GPT Actions から Notion を安全に操作するための Vercel Function プロジェクトです。Notionトークンを GPT に渡しません。

## 1. Notionの準備

1. Notion Developers で **Internal Integration** を作成する。
2. Capabilities で `Read content` と `Insert content` を有効にする。
3. Project Genesis の対象DBで `…` → **Add connections** を選び、そのIntegrationを追加する。
4. 各DBで **Manage data sources** → **Copy data source ID** を選び、IDを控える。

## 2. Vercelの準備

1. このフォルダーを新しいGitHubリポジトリとして登録する。
2. Vercelで **Add New → Project** を選び、リポジトリをImportする。
3. Vercelの Project Settings → Environment Variables に以下を設定する。

```text
NOTION_API_KEY=NotionのInternal Integrationトークン
CONNECTOR_API_KEY=自分で生成したConnector用キー
DATABASES_JSON={"world_settings":"<Data Source ID>","tasks":"<Data Source ID>","development_logs":"<Data Source ID>"}
PROPERTY_NAMES_JSON={"title":"名前","category":"カテゴリ","tags":"タグ","summary":"概要","state":"正史","ai_summary":"AI要約","relations":"関連ページ","priority":"優先度","work_status":"状態","due_date":"期限"}
```

4. Deploy を実行する。表示される `https://<project>.vercel.app` が実URLである。

## 3. 最初の確認

```text
GET https://<project>.vercel.app/api/health
Authorization: Bearer <CONNECTOR_API_KEY>
```

`status: ok` が返れば、GPT Actions の Schema の `servers.url` を次に置き換える。

```yaml
servers:
  - url: https://<project>.vercel.app/api
```

GPT Actions の Authentication は **API Key / Bearer** を使い、値に `CONNECTOR_API_KEY` を登録する。Notionのトークンは登録しない。

## エンドポイント

| メソッド | パス | 役割 |
|---|---|---|
| GET | `/api/health` | 接続確認 |
| POST | `/api/search` | Notion横断検索 |
| POST | `/api/databases/search` | DB内検索 |
| POST | `/api/pages` | ページ作成 |
| GET/PATCH | `/api/pages/{page_id}` | ページ取得・更新 |
| POST | `/api/pages/{page_id}/blocks` | ブロック追記 |
| POST | `/api/duplicates/search` | タイトル重複候補 |
| POST | `/api/conflicts/check` | Canonical競合候補 |

## 注意

- `.env`、Notion Token、Connector Key は絶対にコミットしない。
- `DATABASES_JSON` に登録した DB 以外には書き込めない。
- 重複・矛盾判定は初期版ではタイトルと送信属性に基づく。運用データが増えたら正規化・ベクトル検索・監査DBを追加する。
- Notionのプロパティ名を変えたら `PROPERTY_NAMES_JSON` も更新して再デプロイする。

