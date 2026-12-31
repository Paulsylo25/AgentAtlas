# AgentAtlas

Map a business goal to an automation pattern, reusable roles, a proposed specialist and the integration it needs. Inspect assumptions and export a blueprint.

**Enterprise AI Agent Advisor · Operation AI Santa**

The public V1.1 release is separate from this local branch. [Try Design locally](http://127.0.0.1:4173/AgentAtlas/#studio) after starting the preview. See the [team walkthrough and platform contract](ADVISOR.md).

The goal designer matches keywords locally to [reviewed scenarios](config/solutions.json) and the four ITSM examples. Try “Build an SAP password reset agent” and switch between local SAP ECC credentials and corporate sign-in. The percentages count equally weighted components. They are editable planning assumptions, not estimates of engineering effort or vendor coverage.

The separate service desk assessment below the designer supports ServiceNow ITSM. The browser combines structured answers with [task and source records](config/platforms.json) to create an editable assessment and downloadable text blueprint. The assessment notes stay local. No instance data, platform credentials or external model are used. Feedback is saved locally for manual sharing. The public issue link is optional.

[Try the explorer](#try-the-explorer) · [Learning paths](#learning-paths) · [Run locally](#run-locally) · [Configuration](#configuration) · [Deployment](#deployment)

## What can a support assistant decide?

A customer asks for a refund because a parcel is late. The assistant can read shipment records and draft a reply. Only a supervisor can authorize payment. What should the assistant do if the carrier lookup is unavailable? How should a team test a new prompt or decide whether fewer retries actually save money?

AgentAtlas follows this fictional Northline Support case from design through release and operations. Architects can compare workflows, engineers can reproduce evaluation decisions, and operations teams can trace costs back to outcomes. Each guide includes a worked example, an editorial recommendation and links to sources.

## Try the explorer

After [starting the site](#run-locally), open **Recommendations** in the navigation bar.

1. Choose **Draft a support reply** and **Connected workspace**. The preferred pattern uses a bounded carrier lookup.
2. Open **Tools & MCP** to see the integration and its access boundary. Open **AI Control Tower** to see who must approve the reply.
3. Switch to **Records only**. The carrier tool is unavailable, so the recommendation changes to human-assisted drafting. The explorer explains the exclusion.
4. Keep **Records only** and choose **Review a prompt change**. The evaluation harness is unverified, so the explorer requests manual review.

![The explorer connects a support reply to a bounded lookup, a reply assistant, a carrier integration, a versioned prompt, an evidence check, supervisor review and cost per resolution.](docs/recommendation-explorer.png)

### Expected outcomes

| Business goal | Connected workspace | Records only |
| --- | --- | --- |
| Draft a support reply | Bounded lookup | Human-assisted drafting |
| Review a prompt change | Paired evaluation | Manual review required |
| Investigate rising costs | Trace analysis | Batch reconciliation |

The workspaces, approvals and tool capabilities are illustrative. The site performs no model inference, calls no enterprise systems and cannot authorize actions. A recommendation describes a possible design for the selected example.

## Learning paths

| Path | Question | Guides in reading order |
| --- | --- | --- |
| Design | Which workflow fits, and where should authority stop? | [Agent Architecture](content/guides/architecture.json) → [Agentic Patterns](content/guides/patterns.json) → [Context Engineering](content/guides/context.json) → [Model Context Protocol](content/guides/mcp.json) |
| Release | Does a prompt revision qualify for review? | [PromptOps](content/guides/prompts.json) → [EvalOps](content/guides/evalops.json) → [AI Control Tower](content/guides/control.json) |
| Operate | Did reducing retries improve cost per successful task? | [AgentOps](content/guides/agentops.json) → [AI FinOps](content/guides/finops.json) |

The links above open the source records. On the site, each path ends with a decision checklist. Readers can open individual guides directly or mark them complete and continue from the home page.

**Example from Operate.** A batch costs $12 and resolves eight tickets, or $1.50 per resolution. A stricter retry limit reduces spend to $10 but resolves only six tickets, or $1.67 per resolution. The lower bill hides a higher cost per successful outcome.

## Run locally

Use Node.js 26.15.1 as specified in [.nvmrc](.nvmrc), plus npm. From the repository root, run the following commands.

```sh
npm ci --ignore-scripts
npm test
npm run build
node scripts/artifact.mjs
npm start
```

Open [AgentAtlas locally](http://127.0.0.1:4173/AgentAtlas/) or jump to the [recommendation explorer](http://127.0.0.1:4173/AgentAtlas/#recommendations). Stop the server with Control-C. Rebuild after changing content, styles or scripts. Restart the server when the route list changes.

No API keys, database or cloud account are needed for local use. The preview server binds to the local machine.

## How it works

```mermaid
flowchart LR
    A[Guides, journeys and cases] --> B[JSON Schema and reference checks]
    C[Recommendation catalog] --> D[Eligibility and preference rules]
    B --> E[Static HTML generator]
    D --> E
    E --> F[Verified dist directory]
    F --> G[GitHub Pages]
```

Node.js builds a home page, three journey pages, nine guide pages and a recovery page. The browser receives HTML5, CSS and small JavaScript modules. The build computes every configured goal and workspace pair. With JavaScript disabled, readers can follow the guides and read all recommendation combinations.

| Location | Responsibility |
| --- | --- |
| [content/](content/) | Guides, ordered learning paths and synthetic cases |
| [config/recommendations.json](config/recommendations.json) | Goals, profiles, patterns, agents, tools, prompts, evaluations, controls and cost measures |
| [schemas/](schemas/) and [validator](scripts/validate.mjs) | JSON structure, unique IDs, references and coverage checks |
| [Decision logic](scripts/recommend.mjs) | Catalog validation, eligibility checks and selection |
| [Renderers](scripts/render/) and [assets](assets/) | HTML templates, diagrams, styles and browser interactions |
| [tests/](tests/) | Content validation, recommendation rules and regression fixtures |
| [Pages workflow](.github/workflows/deploy.yml) | Build, verify and deploy the generated site |

## Configuration

The engine checks patterns in the order listed under each goal. For example, the Design entry in [the catalog](config/recommendations.json) has this shape.

```json
{
  "name": "Draft a support reply",
  "patterns": ["lookup", "review"]
}
```

For each candidate, the engine checks whether its governance rule allows it, its agent has the required capability, its prompt version is approved and its tool is supported and verified for the selected workspace. The first eligible pattern wins. If all candidates fail, the reader sees the exclusion reasons and a manual review message.

The evaluation and cost records describe what a team should measure. They do not participate in ranking. Approval flags model fictional decisions and do not enforce permissions in an external system.

### Make a change

1. Edit a guide or catalog entry in the source files. Keep guide filenames aligned with their IDs and preserve citations.
2. For a new tool, supply a classification in every workspace. For a new pattern, link an agent, capability, tool, prompt, evaluation, control and cost rule, then include its ID in a goal.
3. Update [recommendation tests](tests/crosswalk.test.mjs) for preferred, fallback and blocked outcomes.
4. Run the local build and verification commands. Edit source files only, since the next build regenerates `dist/`.

## Testing

With the preview running, use another terminal for the browser checks.

```sh
# Installed Google Chrome
node scripts/browser.mjs

# Optional Playwright browser downloads and checks
npx playwright install firefox webkit
node scripts/browser.mjs firefox
node scripts/browser.mjs webkit

# Chrome navigation, reflow, network and performance checks
node scripts/readiness.mjs
```

The browser suite exercises the explorer, learning progress, page widths and automated accessibility rules. The readiness suite also checks navigation without scripts and measures simulated mobile page loads. These checks run separately from the deployment workflow.

Independent domain review, manual accessibility checks, testing on physical mobile devices and reader trials remain outstanding.

## Privacy and content boundaries

A browser-local flag remembers that the welcome greeting has appeared. If persistent storage is blocked the greeting uses session storage, or stays off if both are unavailable. The greeting flag stays on the device.

The public GitHub Pages footer uses CounterAPI.com for approximate total visits across V1 and V2. Only the production origin and project path enable requests. A session storage flag limits increments to one attempt per tab session. Reloads and blocked storage use read-only requests. Failed attempts can undercount. Public requests, bots and new tabs can inflate totals. No historical visits are imported.

The service receives a fixed public counter path, IP address and normal browser connection metadata. Counts and provider statistics may be public. Requests omit credentials and referrers and include no user inputs, page paths, identifiers or plan contents. No third-party scripts are loaded. Only nonnegative safe integer counts are displayed. If unavailable, the planner still works. Run `node scripts/browser-visits.mjs` to test with intercepted requests.

Completion is self-reported. By default, completed guide IDs stay in browser session storage. **Remember on this device** enables local storage for the same browser and origin. **Reset** clears the saved completion and turns off persistence. The application does not send learning progress to a server.

Treat repository files and generated pages as public. Keep credentials, customer records, private endpoints and production traces out of examples, configuration and screenshots.

## Deployment

The intended [GitHub Pages site](https://paulsylo25.github.io/AgentAtlas/) becomes available after the first successful deployment.

1. In the repository, open **Settings → Pages** and select **GitHub Actions** as the publishing source.
2. Push to `main` or run **Publish AgentAtlas** manually from the **Actions** tab on `main`.
3. The workflow installs locked dependencies, runs unit tests, builds the site and checks the generated files against the build inputs. Only `dist/` is uploaded to Pages.
4. Once the deployment succeeds, open the site while signed out. Refresh a nested guide, try the explorer and check that a missing URL offers a route home.

The default base path is `/AgentAtlas/`. If deploying under another repository name, set `SITE_BASE` consistently for the build, artifact verification and local server. Update the URLs in the browser checks and this README as well.

## Color guidelines

[View the palette](docs/color-guidelines.png) or open [the interactive guide](docs/color-guidelines.html) locally. The Explore toolbar links to the same guide. Edit [the color configuration](config/colors.json) and run `node scripts/render/colors.mjs > docs/color-guidelines.html` to regenerate the standalone file. Run `npm test` and `npm run build` to verify the documented color pairs and update the app. The three colors identify requests, reusable agents and technical agents. The selected label is underlined and connected paths are emphasized.
