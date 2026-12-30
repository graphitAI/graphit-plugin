<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://graphit-app.com/brand/v2/deck/graphit-logo-white.png">
  <img alt="Graphit" src="https://graphit-app.com/brand/v2/deck/graphit-logo-black.png" width="260">
</picture>

### Humans define the objectives. Graphit runs the analytics.

Graphit is the Analytics Factory: the AI-native analytics platform where agents run the analytics and your team sets the metrics, rules and access.

[Website](https://graphit-app.com) · [Book a demo](https://graphit-app.com/book-a-demo) · [Docs](https://graphit-app.com/docs) · [npm](https://www.npmjs.com/package/@graphit/cli)

</div>

---

> **an·a·lyt·ics fac·to·ry** *noun* **:** a system of analytics where autonomous agents prepare, query, analyze and validate the data, inside a factory whose objectives, rules and acceptance criteria stay under human control

This is the Graphit plugin and CLI. Add it to **Claude Code**, **Codex** or **Cursor**, and the agent you already work with can run your analytics: answer questions, investigate changes, build live dashboards and send reports, on the knowledge and access your data team owns.

## What runs on the line

| What agents run | Ask your agent |
|---|---|
| **Performance monitoring**<br>Watches every KPI against the objectives your team set. | "Every morning, check ROAS by channel against our targets and post what's off in Slack." |
| **Anomaly investigation**<br>Finds what moved, drills down and explains why. | "Installs fell in Brazil yesterday. Find out why." |
| **A/B testing**<br>Reads every experiment against your acceptance criteria. | "Did paywall_v3 win? We ship at a 3% lift with 95% confidence." |
| **On-demand analysis**<br>Answers anyone's question on the same knowledge. | "Why did churn rise in Q3? Make it a dashboard for finance." |

## Get started

You need a Graphit account ([book a demo](https://graphit-app.com/book-a-demo) if you don't have one), [Node.js](https://nodejs.org) 18 or newer, and [Git](https://git-scm.com).

**1. Install the plugin**

Claude Code, in the terminal, the desktop app or VS Code:

```bash
claude plugin marketplace add https://github.com/graphitAI/graphit-plugin.git
claude plugin install graphit@graphit-plugin
```

Codex:

```bash
codex plugin marketplace add graphitAI/graphit-plugin
codex plugin add graphit@graphit-plugin
```

Cursor, then reload the window:

```bash
npx -y @graphit/cli setup --editor cursor
```

**2. Open a new session and say**

> Onboard me to Graphit

Your agent signs you in and takes you to a first answer. It has to be a new session, because plugins load when a session starts. The plugin runs the CLI for you, so there is nothing else to install.

## Infrastructure for autonomous agents

Agents can only run the analytics on their own with four things in place. Graphit gives them all four.

| What agents need | How Graphit does it |
|---|---|
| **[Managed cache layer](https://graphit-app.com/factory/data-caching)**<br>Ask more. Spend less. | Graphit runs each data source on the schedule you set and keeps a managed copy. People, agents and dashboards read the copy, so the warehouse sees a light, planned load, not every question. |
| **[Trusted knowledge](https://graphit-app.com/factory/semantic-layer)**<br>Knowledge that keeps up with the business | Agents and dashboards ask for a metric by name, never by formula. When your team changes a definition, the next question uses the new one, and every change keeps who made it and why. |
| **[Governed access](https://graphit-app.com/factory/access-profiles)**<br>Who knows the data shapes it. Everyone else builds on it. | The people who know the data create the knowledge. Everyone else, people and agents alike, works inside it. Enforced on the server, in the SQL, never in a prompt. |
| **[Shared data apps](https://graphit-app.com/factory/sharing)**<br>Where people and agents meet around the data | Dashboards, reports and answers are live apps that people and agents open, discuss and build on together, so a number reads the same wherever it lands. |

Runs on Snowflake and BigQuery, plus CSV and Excel files.

### Dashboards your team talks around

A dashboard here is not a screenshot in a thread. It is the live page the thread is about.

- **The same page for everyone.** The UA lead, finance and an agent open one dashboard and read one number. Your agent can pick it up from Claude Code, Codex or Cursor and keep building.
- **It comes to the conversation.** Schedule it to Slack channels and inboxes with a short note from an agent on what changed. With Slack connected, mention `@graphit` in the thread and ask the next question there.
- **Nobody sees half-finished work.** Edits to a shared dashboard wait in a private draft until you publish. Partners outside the company join by email invitation.

### Checked before anyone relies on it

The last station in the factory is the acceptance check, against your criteria. Your team sets the objectives, rules and criteria, and Graphit runs these checks on its side, not in the agent's prompt:

- **Every result says what it stands on:** governed when it is built from your definitions, verified when its SQL matches one, ad hoc when no shared definition exists yet.
- **Your rules run inside the query.** Only people you trust with Explore access can override one. For everyone else it stays on, whatever the prompt says.
- **Dashboards are checked on save.** An edit that adds a graph the server can't see is refused, and `graphit dashboard check` tells you before you save.
- **Definitions can be checked like code.** Keep them in git, and `graphit kb repo verify` fails the pull request when a change doesn't hold up.
- **A changed source doesn't slip through.** When a column your dashboards depend on changes or disappears, the last good version stays up until someone accepts the change.

## Use the CLI directly

For your own terminal, scripts and CI. Inside Claude Code and Cursor you don't need this: the plugin already runs the CLI, and in Claude Code a global install would be used instead of the plugin's up-to-date copy.

```bash
npm install -g @graphit/cli
graphit auth login

graphit kb search revenue                          # Find the metric your team defined
graphit ds list                                    # See the data sources you can read
graphit dashboard export <id> --format pdf         # Save a live dashboard as a PDF
```

<details>
<summary><b>All commands</b></summary>

<br>

| Command | What it does |
|---|---|
| `graphit kb` | The semantic layer: find, create and update models, metrics, groups and rules, or manage them from a git repository |
| `graphit query` | Run SQL on a data source, or on the live warehouse if your access allows it |
| `graphit ds` | Data sources: create from SQL or a file, refresh, schedule, check usage and history |
| `graphit dashboard` | Dashboards: create, edit, check, share, publish, export, invite partners |
| `graphit report` | Scheduled reports by email or Slack, with an optional note from an agent |
| `graphit embed` | Show dashboards inside your own app |
| `graphit connector` | Connections: Snowflake, BigQuery, Slack, GitHub and Bitbucket |
| `graphit metadata` | Browse warehouse schemas, tables and columns |
| `graphit governance` | Governance status and the audit log |
| `graphit team` | The teams you share dashboards with |
| `graphit token` | Access tokens for runs with nobody signed in |
| `graphit status` | What you can read and change |
| `graphit plugin` | Check that the plugin and CLI are up to date |

Add `--help` to any command for its options. Results print as JSON by default; `--output table` is easier to read.

</details>

<details>
<summary><b>CI and scheduled agents</b></summary>

<br>

Use an access token instead of a browser login. A token can only narrow your own access, it lasts up to a year, and its secret is shown once.

```bash
graphit token scope-template > scope.json          # Your access as a scope; cut it down
graphit token create --name nightly-report --scope-file scope.json
export GRAPHIT_TOKEN=...                           # Read it from your secret store
```

</details>

<details>
<summary><b>Updating</b></summary>

<br>

In Claude Code, ask your agent to update Graphit or run `/graphit:update`, then restart. In Codex, use its plugin manager. In Cursor, run `npx -y @graphit/cli setup --editor cursor --update` and reload. A global CLI updates with `npm install -g @graphit/cli@latest`.

</details>

<details>
<summary><b>Cursor: query cards and the local server</b></summary>

<br>

In Cursor 2.6 and newer, query results show as an interactive card in the chat. The plugin runs a small local MCP server for it, `graphit-view`. The server makes no network calls of its own. It reads results saved under `~/.graphit/query-view/`, which are removed after 48 hours, and runs `graphit` commands for the lineage and definitions tabs.

Cursor also loads Claude Code plugins. If Graphit's Claude Code plugin is on for all your projects, setup says so and installs nothing. If it is on for one project only, setup still installs and warns you that Graphit loads twice there.

</details>

<details>
<summary><b>VS Code without Claude Code</b></summary>

<br>

`npx -y @graphit/cli setup --editor vscode --project` writes the Graphit instructions into the repo's `AGENTS.md` and the reference guides into `.vscode/graphit/references/`.

</details>

<details>
<summary><b>Corporate networks and custom servers</b></summary>

<br>

If a proxy inspects your TLS traffic and its certificate lives only in your operating system's trust store, set `GRAPHIT_USE_SYSTEM_CA=1`. It is off by default because reading the system store can crash inside an editor's command sandbox.

The CLI talks to `https://api.graphit-app.com`. Set `GRAPHIT_API_URL` to use a different server.

</details>

## Help

- **Something looks off:** ask your agent, or run `graphit plugin status`.
- **Docs:** [graphit-app.com/docs](https://graphit-app.com/docs), after you sign in.
- **Bugs and requests:** [open an issue](https://github.com/graphitAI/graphit-plugin/issues) or write to [support@graphit-app.com](mailto:support@graphit-app.com).

## License

UNLICENSED. Copyright Graphit.
