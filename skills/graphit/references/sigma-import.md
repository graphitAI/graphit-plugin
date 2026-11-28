# Importing Sigma Spec Files

Load this from semantic-migration.md as soon as the team's definitions turn out to live in Sigma. It holds the Sigma facts and the two commands; semantic-migration.md holds the conversation and its guards, and all of them still apply here.

## Say before starting

- Sigma keeps definitions in two places: data models (tables, columns, metrics, relationships) and workbooks, which add calculations and custom SQL no data model has. The import reads whatever spec files are in the folder and says what was missing. It cannot see a part nobody handed over.
- Workbooks are not rebuilt as dashboards. They are listed with their calculations, as the starting point for building them in Graphit.
- Row-level security does not carry over. The import reports each rule it finds and applies none.
- A relationship between two tables carries over as a pair of entities, but Graphit answers a question from one data source at a time. To cut one table's metric by another table's column, the two need one data source whose SQL joins them. Say so before promising a join, and offer that data source as part of the slice.

## Getting the files

The input is a folder, filled one of two ways:

- **Exported files.** In Sigma, File > View code on a data model or a workbook shows it as YAML. The team saves each one into the folder, under any file name.
- **API credentials.** `graphit kb import sigma-pull --base-url <url> --out <dir>` saves data-model specs, workbook specs and the SQL Sigma runs for each element. The base URL is on Sigma's Developer Access page.

The pull's credentials belong to the team and stay out of this session. Never ask for the client secret, and never put it in a command you run, a file or a message. The user runs the pull in their own terminal: give them `export SIGMA_CLIENT_ID=<client id>`, `export SIGMA_CLIENT_SECRET=<client secret>` and the pull command, with the placeholders left in. It calls nothing in Graphit. It has been tested only against a stand-in for Sigma's API, so say that on a first real run, and read `sigma-pull.json` for what the API refused before treating the folder as complete.

## Dry run first

Use the import for the part that copies as written, never your own translation:

`graphit kb import sigma <dir> --dry-run --org <id>`, with the org id from `graphit status`.

- It converts with fixed rules and writes nothing to Graphit. It does write `plan.json`, `needs-review.md`, `needs-review.json` and `workbooks.json` into the `--out` folder (default `sigma-import/`): say where they landed.
- Read `coverage` in its output first and tell the user what the files did not include: no data models, no workbooks, no element SQL, a data model that a workbook reads and nobody gave, files it could not read. A gap means definitions nobody has looked at, not that there are none.
- A table lands only on the semantic model already bound to its table's data source. Tables without one are listed with the `ds create` command that comes first. Those are the data sources for the slice: still the user's choice, shaped as semantic-migration.md says, each with its build time said first. Start the approved builds together, not one after another (data-sources.md).
- A Sigma spec carries no column types, so a column keeps the type the data source scan found, and a table's formulas are checked only once its data source exists. Run the dry run again when the sources are ready.
- Its needs-review list feeds yours. Formulas are in Sigma's own language: the import translates a fixed set and names every function it did not. Never translate one of those yourself and save it. Show the formula and let the user decide what it should be.
- Pass `--org` on every run. The command refuses when that is not the org you are logged into; never switch orgs or drop the flag to get past it.
- `--map` and `--replace` change what is bound or overwritten. Explain what each would do here and let the user decide; never add one yourself.

## Row security

Each rule the import finds is under `row_security` in its output: the formula, the user attribute and the column it compares. Where a rule is one attribute against one column, the import prints the `graphit embed filter set` command that would limit that data source to one customer.

Never run that command on your own. It changes who sees which rows and needs an org admin signed in through the browser, and the finding is a reading of a formula, not a decision. Show the user each rule and the tables where none was found, say that finding no rule is not proof there is none, and leave the decision to an admin.

## Show what comes in, then ask little

After the dry run, your reply is a picture of the semantic layer they are about to get. It comes before any review item: the models, the headline metrics in plain words, each with what it means, read from its definition, never guessed, and the relationships it found, saying which need a joined data source before they can be used. Then only the decisions that change what a number means, such as one name defined two ways. Everything else gets a default, said in one line they can override, never a question each.

`workbooks.json` lists each workbook's pages, elements and calculations, and the calculations written the same way in two or more workbooks. Offer those as candidates for one governed metric; making one is the user's call.

## Apply

Once the slice's data sources are ready, run the dry run again with the flags the user chose and show what comes in from that plan. Only after they approve it, run the same command without `--dry-run`.

- It writes the whole plan and cannot leave out one item they reject: say so and ask how to go on.
- Anything that already exists in another form is listed, not overwritten, unless they chose `--replace`; anything identical is not written twice.
- It stops at the first item the server refuses. Read the results, fix what the error names, and run it again.
- In an org whose knowledge base a repository owns it refuses to write: follow the repository path in semantic-migration.md.
