# Step 03 notes: Resources and Prompts

**Live `/mcp` URL:** https://learn-mcp-step-03.umaidhassan15.workers.dev/mcp

> Claude wrote the first drafts of the sections below. Read them, change anything you don't agree with, and put them in your own words before you commit.

## What changed from step 2

- **Resources:** every note is now also a resource at `note://{id}` (a *resource template*). `resources/list` shows the newest 50 notes, and `resources/read` returns a note's text, labelled as user-written data.
- **Prompt:** `summarize_notes`, with an optional `tag` (a note kind: call, meeting, email, task or other). It returns a ready-made message that tells the model to use `list_notes`, `get_note` and the `note://` resources.
- **List-changed notification:** `create_note` and `delete_note` call `notify.resourcesChanged()` on the handler, so a client with an open `subscriptions/listen` stream hears that the resource list changed.
- Own KV namespace `learn-mcp-step-03-notes`, Worker `learn-mcp-step-03`. 17 tests (7 from step 2, 10 new).
- `compatibility_date` is 2026-12-22, not the creation day (2026-12-23), because the pinned workerd runtime that runs `npm run dev` and the tests only knows dates up to 2026-12-22.

## The three primitives, and who controls each

| Primitive | Who decides to use it | In this server |
| --- | --- | --- |
| Tool | The **model**, when it thinks the tool helps | `list_notes`, `get_note`, `create_note`, `delete_note` |
| Resource | The **app or the user**, who attach it to the chat | `note://{id}` |
| Prompt | The **user**, who picks it from a menu | `summarize_notes` |

## Watching the list-changed notification arrive

Start `npm run dev`, then open two PowerShell windows in this folder.

Window 1 holds a `subscriptions/listen` stream open:

```powershell
curl.exe -N http://localhost:8787/mcp -H "content-type: application/json" -H "accept: application/json, text/event-stream" -H "mcp-protocol-version: 2026-07-28" -H "mcp-method: subscriptions/listen" -d "@curl/listen.json"
```

Window 2 creates a note while it is open:

```powershell
curl.exe http://localhost:8787/mcp -H "content-type: application/json" -H "accept: application/json, text/event-stream" -H "mcp-protocol-version: 2026-07-28" -H "mcp-method: tools/call" -H "mcp-name: create_note" -d "@curl/create-note.json"
```

Window 1 first shows `notifications/subscriptions/acknowledged`, then `notifications/resources/list_changed` when the note is saved. (Checked on 2026-12-23.) Use `curl.exe`, not `curl`: in Windows PowerShell, `curl` is a different command.

**Why it only reaches clients listening on the same handler, and why that's fine here.** The handler keeps its list of open listen streams in the memory of one running copy of the Worker. Cloudflare runs many copies, so in production a note created on one copy can't reach a stream held open on another, and Workers also refuse to write from one request into another request's stream in some cases (the test runtime does this, which is why the automated test only checks that a stream opens). That's acceptable for this step because the notice is only a hint to refresh: nothing is lost if it doesn't arrive, since the client can list again and the tools always read the current notes from KV. Delivering it reliably to every client needs one shared place that holds the streams, such as a Durable Object (step 11).

## How each client shows resources and prompts (checked 2026-12-23)

- **Claude:** the **+** menu lists the `summarize_notes` prompt ("Summarize my notes"), and running it attaches the prompt's message to the chat as text (`claude.png`). The menu offers no way to attach a note as a resource: the connector's entry only turns it on or off. So the resource is shown with the MCP Inspector instead (`chatgpt2.png`).
- **ChatGPT:** ChatGPT doesn't offer resources or prompts in its menus. Only the tools work there (`chatgpt.png` shows `create_note`).
- **MCP Inspector:** used instead for ChatGPT's part. The Prompts tab runs `summarize_notes` (`chatgpt1.png`), and the Resources tab lists the notes and reads `note://{id}` (`chatgpt2.png`).

## Why MCP prompts are rarely used today, and how skills (step 10) differ

MCP prompts are rarely used today because users must select them manually from a menu that some clients display differently or do not provide at all. If users do not know a prompt exists, they may never use it. In contrast, a skill served over MCP lets the model identify relevant guidance from a short description and load the full instructions only when needed, even if the user never mentions the skill by name. Delivering these instructions as resources, such as skill://, also reduces reliance on client-specific prompt menus, making skills easier to use across clients that support this approach.

- **Prompts** must be picked by a person, from a menu the client may or may not show. If the user doesn't know the prompt exists, it never runs, and clients show prompts differently (or not at all).
- **A skill served over MCP** is picked by the **model**: it sees a short description of each skill and loads the full instructions only **when the task needs them**, so the know-how is there even if the user never asks for it by name.
- Skills work better across clients because they're delivered as resources (`skill://`) that the model reads, rather than depending on each client building a prompt menu.

## Tool, resource or prompt? A review of each feature

Each feature is classified according to how it is used. list_notes and get_note are tools because the model calls them while answering, choosing filters, pages or a specific note ID. get_note remains useful alongside resources because some clients do not allow users to attach resources. create_note and delete_note are also tools because they change stored data, with host-visible annotations indicating their effects; deletion uses destructiveHint to help the host identify actions that may require confirmation. In contrast, note://{id} is a resource because it provides existing data at a fixed address that a user can choose to attach, without changing anything. Finally, summarize_notes is a prompt because the user deliberately starts a predefined task with one argument, although a skill would be more suitable in step 10.

| Feature | It is a… | Why |
| --- | --- | --- |
| `list_notes` | Tool | The model chooses filters (customer, kind) and pages while answering. |
| `get_note` | Tool | The model needs a note's full text mid-answer, chosen by ID. Kept even with resources, because not every client lets users attach resources. |
| `create_note` | Tool | It changes data, so it must be a tool, with annotations the host can see. |
| `delete_note` | Tool | It removes data (`destructiveHint`), so it must be a tool the host can confirm. |
| `note://{id}` | Resource | Fixed data at an address that a person chooses to attach. Reading it changes nothing. |
| `summarize_notes` | Prompt | A task a person starts on purpose, with one argument. In step 10 this would be better as a skill. |

Suggestions: nothing needs to move. Searching notes by a word should stay a tool, not a resource, because the model chooses the word.

## Practice questions

Practice: 1 D, 2 A, 3 B, 4 C, 5 D, 6 A, 7 B, 8 C, 9 D, 10 B, 11 C, 12 B, 13 A, 14 D, 15 A

**Score: 15 / 15** (answered 2026-12-23, without AI, then marked against the answers in the step README).

## Reflection

- **What I learned:** I learned that tools, resources and prompts are different because of who chooses them. The model chooses tools, the app or I attach resources, and I pick prompts from a menu. Before this step, I could have easily thought that everything in an MCP server was just a tool. Now I can look at a feature and ask, "Who decides to use this?" I also learned that text inside a note is only data, even if it looks like an instruction.
- **What was hard and how I got past it:** The MCP Inspector confused me at first. I was looking for a website link, but it is actually a small app that runs on my own computer from PowerShell. Then it asked me for a Server ID, and I didn't know what to enter. I got past it by asking about each thing when I got stuck, and I found out that the ID is just a nickname I choose. The difference between resources and tools also took some thought, and working through the practice questions helped me with it.
- **What I will learn next on my own:** I want to get comfortable using the Inspector without help, so I can test a server myself. I also want to read through the step 03 code and explain in my own words how a note becomes a resource. After that, I want to learn how skills work and when to use one instead of a prompt.
