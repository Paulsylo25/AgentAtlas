# Enterprise AI Agent Advisor · V2 preview

Platform contract in config/platforms.json. Each stable platform ID defines name, product, process, review date, input labels, vendor sources and tasks. Each task links required input IDs and source IDs, with an example, design pattern, proposed role, prompt or classification instructions, test and implementation guidance. Additional platforms need a reviewed catalog and a matching rules adapter. Only ServiceNow is supported today.

Acceptance checks cover the four ITSM scenarios, blocked data dependencies, human review, external access, estimates, blueprint export and local feedback. Narrative text is included verbatim in the local brief. Structured answers determine recommendations. Never send form contents to analytics, GitHub or ServiceNow.

## Five-minute team walkthrough

1. Open [Design](http://127.0.0.1:4173/AgentAtlas/#design) on the preview computer. Other computers cannot use this localhost link.
2. Choose **Find a fix faster**. Enter a fictional problem such as “Help analysts find a verified fix for recurring VPN issues.”
3. Select **Incident description and work notes** plus **Approved knowledge articles**. Leave external access and custom requirements off.
4. Keep analyst review enabled. Enter 500 tickets per month and four minutes saved per ticket. Generate the blueprint.
5. Open AI FinOps. The gross estimate is 33.3 hours before rework, licensing and oversight. Review the proposed controls and open a vendor reference. Download the text file.
6. Edit the answers and remove approved knowledge articles. Confirm that the blueprint calls for manual review and identifies the missing evidence.
7. Open Feedback. Download a note to share privately. The public issue link opens a separate form and does not include your text.

Questions for the pilot facilitator: Can a reader identify what to try first, what is unavailable and who approves a change? Which term felt unclear? Record anonymous outcomes only. This walkthrough does not replace the V1 reading pilot.

## Zero-touch service desk workspace

Open the homepage and enter “Create 10 agents for a zero-touch service desk”. The local matcher supports 1–10 agents in curated catalog order. A number selects the first N entries. It does not infer your service desk volume, invoke models or discover installed assets. Click a technical agent and its reusable roles to inspect proposed dependencies. Compare the two end-to-end flow outcomes, adjust volume and context, then export the Markdown blueprint.

The [portfolio](config/desk.json) defines technical agents, shared roles, outcomes, escalation owners, integration candidates, component counts and illustrative per-call input and output tokens. A case follows one route. At equal routing and 1,000 cases, the sample total is 3,550,000 tokens. Measure real usage per route before allocating spend. Shared roles can be deterministic checks and need not be separate LLM calls.

The AI Control Tower checklist is local to this page and resets when a new goal loads. Confirm platform release, permissions and governance policy. The export is planning evidence only. Follow the linked official intake and lifecycle documentation to submit requests and reconcile inventory separately.

## Department plans
In config/solutions.json, each department case uses the standard solution fields plus a department, ordered flow, integration check and illustrative tokenExample (total input, total output and call count per request). Three role IDs feed the diagram. Each source ID must resolve to a vendor page. Reviewed 2026-12-30 against ServiceNow Employee Center, HR Service Delivery and IT Service Management product overviews linked in the catalog. Components, workflow designs and budgets are illustrative. Verify local licensing, records and permissions before implementation.
