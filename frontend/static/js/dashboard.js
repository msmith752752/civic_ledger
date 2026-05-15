let allFeedItems = [];

async function loadFeed() {

    const response =
        await fetch("http://127.0.0.1:8000/daily-feed");

    const data =
        await response.json();

    allFeedItems = data.daily_feed;

    updateStats(allFeedItems);

    renderFeed(allFeedItems);

    document.getElementById("last-updated-time")
        .innerText = new Date().toLocaleString();

    setupFilters();
}

function updateStats(feedItems) {

    const topics =
        [...new Set(feedItems.map(item => item.topic))];

    const entities =
        new Set();

    feedItems.forEach(item => {
        item.entities.forEach(entity => {
            entities.add(entity);
        });
    });

    document.getElementById("issue-count")
        .innerText = feedItems.length;

    document.getElementById("topic-count")
        .innerText = topics.length;

    document.getElementById("entity-count")
        .innerText = entities.size;
}

function renderFeed(feedItems) {

    const container =
        document.getElementById("feed-container");

    container.innerHTML = "";

    feedItems.forEach((item) => {

        const entities = item.entities
            .map((entity) =>
                `<span class="entity-pill">${entity}</span>`
            )
            .join("");

        const timeline = item.timeline
            .map((event) => {
                return `
                    <div class="timeline-item">

                        <div class="timeline-date">
                            ${event.date}
                        </div>

                        <div class="timeline-body">
                            <strong>${event.event_type}</strong>

                            <p>${event.description}</p>
                        </div>

                    </div>
                `;
            })
            .join("");

        const sources = item.sources
            .map((source) => {
                return `
                    <a class="source-link"
                       href="${source.source_url}"
                       target="_blank"
                       rel="noopener noreferrer">

                        ${source.source_name} ↗

                    </a>
                `;
            })
            .join("");

        container.innerHTML += `
            <article class="feed-card">

                <div class="card-meta">
                    <span>${item.topic}</span>
                    <span>${item.location}</span>
                    <span>${item.status}</span>
                </div>

                <h2>${item.issue_title}</h2>

                <p class="summary">
                    ${item.summary}
                </p>

                <div class="section">

                    <h3>Entities Tracked</h3>

                    <div class="entity-row">
                        ${entities}
                    </div>

                </div>

                <div class="section">

                    <h3>Timeline</h3>

                    <div class="timeline">
                        ${timeline}
                    </div>

                </div>

                <div class="section">

                    <h3>Sources</h3>

                    <div class="source-row">
                        ${sources}
                    </div>

                </div>

            </article>
        `;
    });
}

function setupFilters() {

    const buttons =
        document.querySelectorAll(".filter-btn");

    buttons.forEach((button) => {

        button.addEventListener("click", () => {

            buttons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");

            const topic =
                button.dataset.topic;

            if (topic === "All") {

                renderFeed(allFeedItems);

            } else {

                const filtered =
                    allFeedItems.filter(
                        item => item.topic === topic
                    );

                renderFeed(filtered);
            }
        });
    });
}

loadFeed();