<script>
    import { page } from "$app/state";
    import { generateQuery } from "../lib/scripts/utils";

    let types = "{overlay}";
    let pfpType = "normal";
    let username = "{username}";
    let user = "Dinnerbone";
    let overlay = "normal";
    let url = "";

    let no_bg = false;
    let no_backdrop = false;
    let flip = false;
    let namemc = false;

    let color1 = "#9efff4";
    let color2 = "#a3e552";

    let props = [];

    function toggleProp(prop) {
      props = props.includes(prop) ? props.filter(p => p !== prop) : [...props, prop];
    }

    async function copyToClipboard(text) {
      try {
        await navigator.clipboard.writeText(text);
        alert("Copied to clipboard!");
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }

    async function downloadImage() {
      try {
        const imageUrl = `${page.url}api/pfp/${overlay}/${user}.png${query}`;
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${user}_${overlay}.png`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error("Failed to download image:", err);
      }
    }

    let query = "";
    $: query = generateQuery([
        { url },
        { "pfp-type": pfpType == "normal" ? "" : pfpType },
        { namemc: namemc ? "true" : "" },
        { "no-backdrop": no_backdrop ? "true" : "" },
        { flip: flip ? "true" : "" },
        { "no-background": no_bg ? "true" : "" },
        { props: props.length ? props.join(",") : "" },
        {
            gradient:
                !no_bg && color1 && color2
                    ? `${color1.replace("#", "")}-${color2.replace("#", "")}`
                    : "",
        },
    ]);
</script>

<main>
    <h2>
        <img class="img" src="https://minotar.net/avatar/Suss" alt="steve :)" />
        mcpfp - modified
    </h2>
    <h3>
        a modifed version of <a href="https://github.com/MauritsWilke/mcpfp"
            >MauritsWilke/mcpfp</a
        > to use custom image gen
    </h3>

    <div class="top-row">
        <div class="picture-box">
            <div class="picture-container">
                <img
                    src="{page.url}api/pfp/{overlay}/{user}.png{query}"
                    alt=""
                    style="margin: 0;"
                />
                <div class="image-buttons">
                    <button class="action-btn" on:click={downloadImage} title="Download image">
                        Download
                    </button>
                    <button class="action-btn" on:click={() => copyToClipboard(`${page.url}api/pfp/${overlay}/${user}.png${query}`)} title="Copy image URL">
                        Copy
                    </button>
                </div>
            </div>
        </div>
        <div class="api-box">
            <h3>API Details</h3>
            <p>Base URL for all endpoints</p>
            <code class="url">{page.url}</code>
            <h3>Endpoints</h3>
            <p>Minecraft full body skin image with types for custom img gen</p>
            <code class="get">GET /api/pfp/{types}/{username}.png</code>
            <p>
                Available types: <code>normal</code>,<code>warn</code>,<code
                    >mute</code
                >,<code>jail</code>,<code>ban</code>,<code>kick</code>
            </p>
            <p>Example:</p>
            <div class="example-row">
                <code class="link">{page.url}api/pfp/{overlay}/{user}.png{query}</code>
                <button class="copy-btn" on:click={() => copyToClipboard(`${page.url}api/pfp/${overlay}/${user}.png${query}`)} title="Copy example URL">
                    📋
                </button>
            </div>
        </div>
    </div>

    <div class="profile-info-box wide-box">
        <div class="box2">
            <p>Username</p>
            <input type="text" bind:value={user} />
            

            <p>Use URL (external skin file)</p>
            <input type="text" bind:value={url} />

            <div class="boolbox">
                <input type="checkbox" bind:checked={no_bg} />
                <p>No Background?</p>
            </div>

            <div class="boolbox">
                <input type="checkbox" bind:checked={namemc} />
                <p>NameMC skin?</p>
            </div>

            <div class="boolbox">
                <input type="checkbox" bind:checked={flip} />
                <p>Flip horizontally?</p>
            </div>

            <div class="boolbox">
                <input type="checkbox" bind:checked={no_backdrop} />
                <p>No Backdrop?</p>
            </div>
        </div>
        <div class="box3">
            <p>Avatar Type</p>
            <div class="properties" style="display: flex; flex-wrap: wrap; gap: 8px;">
                <button
                    aria-label="Normal avatar"
                    style="display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;
                background-image: url('/normal.png'); background-size: cover;
                {pfpType == 'normal'
                        ? 'border: 3px solid #ff9795;'
                        : ''}"
                    on:click={() => (pfpType = "normal")}
                >
                </button>
                <button
                    aria-label="Chibi avatar"
                    style="display: flex; align-items: center; justify-content: center; width: 60px; height: 60px;
                background-image: url('/chibi.png'); background-size: cover;
                {pfpType == 'chibi'
                        ? 'border: 3px solid #ff9795;'
                        : ''}"
                    on:click={() => (pfpType = "chibi")}
                >
                </button>
            </div>
            
            <div class="grad" style="margin-top: 10px;">
                <p>Gradient : </p>
                <div class="colors" style="display: flex; gap: 10px; align-items: center;">
                    <input type="color" bind:value={color1} />
                    <input type="color" bind:value={color2} />
                </div>
            </div>

            <p>Overlay</p>
            <select name="types" id="types" bind:value={overlay}>
                <option value="normal">normal</option>
                <option value="warn">warn</option>
                <option value="mute">mute</option>
                <option value="jail">jail</option>
                <option value="ban">ban</option>
            </select>

            <p>Props (cosmetics)</p>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                <button
                    class={props.includes("rose") ? "prop-chip selected" : "prop-chip"}
                    on:click={() => toggleProp("rose")}
                >
                    🌹 Rose
                </button>
                <button
                    class={props.includes("crown") ? "prop-chip selected" : "prop-chip"}
                    on:click={() => toggleProp("crown")}
                >
                    👑 Crown
                </button>
                <button
                    class={props.includes("labcoat") ? "prop-chip selected" : "prop-chip"}
                    on:click={() => toggleProp("labcoat")}
                >
                    🥼 Labcoat
                </button>
                <button
                    class={props.includes("batman") ? "prop-chip selected" : "prop-chip"}
                    on:click={() => toggleProp("batman")}
                >
                    🦇 Batman
                </button>
            </div>

            
        </div>
    </div>

    <div class="info-box wide-box">
        <p>
            You can find the source code here: <a
                target="_blank"
                href="https://github.com/towsifkafi/mcpfp"
                >https://github.com/towsifkafi/mcpfp</a
            >
        </p>
        <p>
            Running on <a
                target="_blank"
                href="https://developers.cloudflare.com/workers"
                >Cloudflare Workers</a
            >
        </p>
    </div>
</main>

<style lang="scss">
    @import url("https://fonts.googleapis.com/css2?family=Roboto:wght@300&display=swap");
    :global(body) {
        background-color: rgba(0, 0, 0, 0.946);
        color: #fff;
        font-family: "Roboto", sans-serif;
        margin: 0;
        padding: 20px;
    }
    main {
        max-width: 1200px;
        margin: 0 auto;
    }
    .img {
        width: 25px;
        height: 25px;
        margin-right: 5px;
    }
    img {
        max-width: 100%;
        height: auto;
        margin: 20px 0;
    }
    h2 {
        display: flex;
        align-items: center;
    }
    h2,
    h3 {
        margin-block-start: 0em;
        margin-block-end: 0.4em;
    }
    p {
        margin-block-start: 0.6em;
        margin-block-end: 0.6em;
    }

    a:link,
    a:visited,
    a:hover,
    a:active {
        text-decoration: none;
    }
    a {
        color: #ff9795;
        &:visited {
            color: #95ffb7;
        }
    }

    .top-row {
        margin-top: 20px;
        display: flex;
        width: 100%;  
        gap: 20px;
    }

    .picture-box {
        background: #1d1d1d;
        border-radius: 8px;
        padding: 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        min-width: 300px;
    }

    .picture-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 15px;
    }

    .image-buttons {
        display: flex;
        gap: 10px;
    }

    .action-btn {
        background: #ff9795;
        color: #1d1d1d;
        border: none;
        padding: 8px 14px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        font-family: "Roboto", sans-serif;
        font-size: 0.95em;
        transition: background 0.2s ease;
        
        &:hover {
            background: #ff7a76;
        }
        
        &:active {
            opacity: 0.8;
        }
    }

    .api-box {
        background: linear-gradient(135deg, #1d1d1d 0%, #242424 100%);
        border: 1px solid #2d2d2d;
        border-radius: 8px;
        padding: 20px;
        width: 100%;
        
        h3 {
            font-size: 1.2em;
            font-weight: 600;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 2px solid #ff9795;
            display: inline-block;
        }
        
        h3:first-child {
            margin-top: 0;
        }

        p {
            font-size: 0.95em;
            color: #ccc;
            margin-bottom: 8px;
        }

        code {
            padding: 8px 12px;
            border-radius: 6px;
            display: block;
            margin: 12px 0;
            font-family: "Monaco", "Courier New", monospace;
            font-size: 0.9em;
            line-height: 1.4;
            overflow-x: auto;
            word-break: break-all;
        }

        .url {
            color: #ffd595;
            background-color: #0d0d0d;
            border: 1px solid #3d3d3d;
        }

        .get {
            color: #95ffe3;
            background-color: #0d0d0d;
            border: 1px solid #3d3d3d;
            padding: 10px 12px;
            border-left: 3px solid #95ffe3;
        }

        .link {
            color: #95ffe3;
            background-color: #0d0d0d;
            border: 1px solid #3d3d3d;
            word-wrap: break-word;
        }

        code:not(.url):not(.get):not(.link) {
            background-color: #0d0d0d;
            color: #ff9795;
            padding: 2px 6px;
            display: inline;
            margin: 0 2px;
            border-radius: 3px;
        }
    }

    .example-row {
        display: flex;
        align-items: stretch;
        gap: 8px;
        margin: 12px 0;

        code.link {
            flex: 1;
            min-width: 0;
            margin: 0;
        }
    }

    .copy-btn {
        background: #ff9795;
        color: #1d1d1d;
        border: none;
        padding: 0 10px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 500;
        transition: background 0.2s ease;
        font-family: "Roboto", sans-serif;
        font-size: 0.9em;
        line-height: 1;
        flex-shrink: 0;
        align-self: stretch;
        box-sizing: border-box;
        margin-block: 1px;
        
        &:hover {
            background: #ff7a76;
        }
        
        &:active {
            opacity: 0.8;
        }
    }

    .box2,
    .box3 {
        margin: 10px 0;
        width: 100%;
    }

    .profile-info-box {
        background: #1d1d1d;
        border-radius: 8px;
        padding: 20px;
        margin-top: 20px;
        display: flex;
        flex-wrap: nowrap;
        flex-direction: row;
        gap: 20px;
    }

    input,
    select {
        width: 100%;
        padding: 10px;
        border: 1px solid #3d3d3d;
        border-radius: 4px;
        color: white;
        font-family: "Roboto", sans-serif;
        background-color: #1d1d1d;
        box-sizing: border-box;
    }

    .prop-chip {
        padding: 6px 12px;
        border: 1px solid #3d3d3d;
        border-radius: 4px;
        color: white;
        font-family: "Roboto", sans-serif;
        background-color: #1d1d1d;
        cursor: pointer;
    }
    .prop-chip.selected {
        background-color: #ff9795;
        border-color: #ff9795;
        color: #1d1d1d;
    }

    .grad {
        input {
            width: revert;
            padding: 0;
            cursor: pointer;
        }
        display: flex;
        flex-direction: row;
        gap: 10px;
        align-items: center;
    }

    .boolbox {
        display: flex;
        align-items: center;
        gap: 10px;

        input {
            width: revert;
            padding: 0;
            cursor: pointer;
        }
    }

    .info-box {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
    }

    select {
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ff9795' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-repeat: no-repeat;
        background-position: right 10px top 50%;
        padding-right: 30px;
    }

    ::-webkit-scrollbar {
        width: 5px;
    }

    ::-webkit-scrollbar-track {
        background: #2c2c2c;
        border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb {
        background: #555;
        border-radius: 4px;
    }

    @media (max-width: 767px) {
        .top-row {
            grid-template-columns: 1fr;
            gap: 10px;
            flex-wrap: wrap;
        }
        .picture-box,
        .api-box {
            margin-bottom: 20px;
            width: 100%;
        }
        .profile-info-box {
            flex-wrap: wrap;
            flex-direction: column;
        }
        .info-box {
            flex-direction: column;
            gap: 10px;
        }
    }
</style>
