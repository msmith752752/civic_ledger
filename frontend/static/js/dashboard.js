let allFeedItems = [];

const STATUS_LABELS = {
    pending:     "Pending",
    fulfilled:   "Fulfilled",
    partial:     "Partially fulfilled",
    unfulfilled: "Unfulfilled",
};

// ── Bootstrap ────────────────────────────────────────────────

async function loadFeed() {
    const [feedRes, summaryRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/daily-feed"),
        fetch("http://127.0.0.1:8000/statements/summary"),
    ]);

    const feedData    = await feedRes.json();
    const summaryData = await summaryRes.json();

    allFeedItems = feedData.daily_feed;

    updateStats(allFeedItems, summaryData.total);
    buildFilters(allFeedItems);
    renderFeed(allFeedItems);

    document.getElementById("last-updated-time").innerText =
        new Date().toLocaleString();
}

// ── Stats ─────────────────────────────────────────────────────

function updateStats(feedItems, statementTotal) {
    const topics   = new Set(feedItems.map(i => i.topic));
    const entities = new Set(feedItems.flatMap(i => i.entities));

    document.getElementById("issue-count").innerText     = feedItems.length;
    document.getElementById("topic-count").innerText     = topics.size;
    document.getElementById("entity-count").innerText    = entities.size;
    document.getElementById("statement-count").innerText = statementTotal;
}

// ── Dynamic filters ──────────────────────────────────────────

function buildFilters(feedItems) {
    const topics  = ["All", ...new Set(feedItems.map(i => i.topic))];
    const section = document.getElementById("filter-section");
    section.innerHTML = "";

    topics.forEach((topic, idx) => {
        const btn = document.createElement("button");
        btn.className  = "filter-btn" + (idx === 0 ? " active" : "");
        btn.dataset.topic = topic;
        btn.innerText  = topic;
        btn.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn")
                .forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderFeed(topic === "All"
                ? allFeedItems
                : allFeedItems.filter(i => i.topic === topic));
        });
        section.appendChild(btn);
    });
}

// ── Render ────────────────────────────────────────────────────

function renderFeed(feedItems) {
    const container = document.getElementById("feed-container");
    container.innerHTML = "";
    feedItems.forEach(item => {
        container.innerHTML += buildCard(item);
    });
}

function buildCard(item) {
    return `
        <article class="feed-card">

            <div class="card-meta">
                <span>${item.topic}</span>
                <span>${item.location}</span>
                <span>${item.status}</span>
            </div>

            <h2>${item.issue_title}</h2>

            <p class="summary">${item.summary}</p>

            <div class="section">
                <h3>Entities Tracked</h3>
                <div class="entity-row">
                    ${item.entities.map(e => `<span class="entity-pill">${e}</span>`).join("")}
                </div>
            </div>

            ${buildStatements(item.statements)}

            <div class="section">
                <h3>Timeline</h3>
                <div class="timeline">
                    ${item.timeline.map(buildTimelineItem).join("")}
                </div>
            </div>

            <div class="section">
                <h3>Sources</h3>
                <div class="source-row">
                    ${item.sources.map(buildSource).join("")}
                </div>
            </div>

        </article>
    `;
}

function buildStatements(statements) {
    if (!statements || statements.length === 0) return "";

    const cards = statements.map(stmt => {
        const label      = STATUS_LABELS[stmt.status] || stmt.status;
        const badgeClass = `status-badge status-${stmt.status}`;

        return `
            <div class="statement-card">
                <div class="statement-header">
                    <span class="statement-entity">${stmt.entity}</span>
                    <span class="statement-date">${stmt.date}</span>
                </div>
                <p class="statement-quote">"${stmt.quote}"</p>
                <p class="statement-outcome">${stmt.outcome_notes}</p>
                <div class="statement-footer">
                    <span class="${badgeClass}">${label}</span>
                    <a class="source-link"
                       href="${stmt.source_url}"
                       target="_blank"
                       rel="noopener noreferrer">
                        ${stmt.source_name} ↗
                    </a>
                </div>
            </div>
        `;
    }).join("");

    return `
        <div class="section">
            <h3>Statements &amp; Accountability</h3>
            <div class="statements">${cards}</div>
        </div>
    `;
}

function buildTimelineItem(event) {
    return `
        <div class="timeline-item">
            <div class="timeline-date">${event.date}</div>
            <div class="timeline-body">
                <strong>${event.event_type}</strong>
                <p>${event.description}</p>
            </div>
        </div>
    `;
}

function buildSource(source) {
    return `
        <a class="source-link"
           href="${source.source_url}"
           target="_blank"
           rel="noopener noreferrer">
            ${source.source_name} ↗
        </a>
    `;
}

loadFeed();
