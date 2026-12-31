export function howTo() {
  return `<section class="wrap howTo" id="how-to" aria-labelledby="howTitle">
<h1 id="howTitle">How to use AgentAtlas</h1>
<p>Choose a task below. Each example shows what to select, what to expect and how to use the result. Start with the password reset if this is your first visit.</p>
<p>For more examples, open <a href="#studio">Home</a> and select <strong>Browse plans by area</strong>. Try improving portal search for User Experience, planning employee onboarding for HR or reviewing change risk for IT service management (ITSM).</p>
<div class="scenarioList">
<article>
<span>01 &nbsp; / &nbsp; Home</span>
<h2>Plan an SAP password reset</h2>
<p>Employees want to reset a password without calling the service desk.</p>
<ol>
<li>On Home, select <strong>SAP password reset</strong> or type “Help employees reset their SAP passwords” and select <strong>Show my plan</strong>.</li>
<li>Choose <strong>SAP ECC · local account</strong> for this example. In the diagram, select <strong>Identity verification</strong> to see how the employee is verified.</li>
<li>Switch to <strong>Corporate sign-in · SSO</strong>. Compare the new route, then select <strong>Download plan</strong>.</li>
</ol>
<p class="takeaway"><strong>What changes?</strong> With corporate sign-in, the employee goes to the identity provider’s recovery portal. Confirm who manages passwords before planning an SAP connector.</p>
<a href="#sap-example">Try the SAP example →</a>
</article>
<article>
<span>02 &nbsp; / &nbsp; Agent map</span>
<h2>Find work you can reuse</h2>
<p>Your service desk wants ten agents. Do they each need a separate way to check identity?</p>
<ol>
<li>Open the ten-agent example below. Select <strong>Identity verifier</strong> in the middle column.</li>
<li>Follow the highlighted lines. Each line shows a request that uses this check. Select <strong>Clear selection</strong> to see all paths again.</li>
<li>Choose <strong>Account unlock</strong>, then <strong>Trace resolution</strong>. Compare the normal flow with <strong>Failed checks</strong>.</li>
</ol>
<p class="takeaway"><strong>What can you reuse?</strong> Six of the ten requests share identity verification. Ask your team whether one approved verification service can support them.</p>
<a href="#desk-example">Explore ten service requests →</a>
</article>
<article>
<span>03 &nbsp; / &nbsp; Guided planner</span>
<h2>Help analysts fix VPN issues</h2>
<p>Analysts spend time searching for fixes to recurring connection problems.</p>
<ol>
<li>Choose <strong>Find a fix faster</strong>, then <strong>Continue</strong>.</li>
<li>Select <strong>Incident description and work notes</strong> and <strong>Approved knowledge articles</strong>. Continue with analyst review enabled.</li>
<li>Enter <strong>500</strong> tickets per month and <strong>4</strong> minutes saved per ticket. Select <strong>Build my blueprint</strong> and open <strong>AI FinOps</strong>.</li>
</ol>
<p class="takeaway"><strong>What could you save?</strong> The example gives 33.3 hours per month before review and rework. Compare this with actual time saved in a small trial.</p>
<a href="#design">Open the guided planner →</a>
</article>
</div>
<p class="howNote">Use fictional examples and keep passwords and personal details out of the forms. AgentAtlas creates plans without changing live systems. Check <a href="#discover">ServiceNow capabilities</a> and confirm licenses with your administrator before building.</p>
</section>`;
}
