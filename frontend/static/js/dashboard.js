async function loadFeed(){

    const response =
    await fetch("http://127.0.0.1:8000/daily-feed");

    const data = await response.json();

    const container =
    document.getElementById("feed-container");

    container.innerHTML="";

    data.daily_feed.forEach(item=>{

        container.innerHTML += `
        <div class="feed-card">

            <h2>${item.headline}</h2>

            <p>
            <span class="label">Topic:</span>
            ${item.topic}
            </p>

            <p>
            <span class="label">Prior Statement:</span>
            ${item.prior_statement}
            </p>

            <p>
            <span class="label">Recent Action:</span>
            ${item.recent_action}
            </p>

            <p>
            <span class="label">Context:</span>
            ${item.context}
            </p>

        </div>
        `;
    });

}

loadFeed();