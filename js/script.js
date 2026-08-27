let currentsongs = new Audio();
let songs;
let currFolder;
function formatTime(seconds) {
    if (!seconds || isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    seconds = Math.floor(seconds);

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

 return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function getsongs(folder) {
    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:3000/${folder}/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");
    songs = [];

    for (let index = 0; index < as.length; index++) {
        const element = as[index];

      if (element.href.toLowerCase().includes(".mp3")) {

            songs.push(element.href.split("/").pop());
        }
    }

    let songul = document.querySelector(".songslist").getElementsByTagName("ul")[0];
    songul.innerHTML = "";

    for (const song of songs) {
        let displayName = song;

        songul.innerHTML = songul.innerHTML + `<li>
            <img class="invert" src="img/music.svg" alt="">
            <div class="info">
            <div> ${displayName.replaceAll("%20", " ")
                .replaceAll("songspun", " ")
                .replaceAll("oldhindisongs", " ")
                .replaceAll("%5C20", " ")
                .replaceAll("Durander", " ")
                .replaceAll("talwinder", " ")
                .replaceAll("%5C", " ")
                .replaceAll("songs", " ")
                .replaceAll("Atef", " ")
                .replaceAll("RFAK", " ")
                .replaceAll("Udi-Nara", " ")
                .replaceAll("_", " ")
                .replaceAll("Kis-kum", " ")  
                .replaceAll("M.R", " ")
                .replaceAll("UNFAK-Songs", " ")
                .replaceAll("-", " ")
                .replaceAll("y2mate.com", " ")
            } </div>
                <div>RSJ</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>
        </li>`;
    }

    Array.from(document.querySelector(".songslist").getElementsByTagName("li")).forEach((e, index) => {
        e.addEventListener("click", () => {
            playMusic(songs[index]);
        });
    });


}

const playMusic = (track, pause = false) => {
    currentsongs.src = track// play full URL
    if (!pause) {
        currentsongs.play();
        play.src = "img/pause.svg";

    }
    let songName = track.split("/").pop();
    songName = songName
        .replaceAll("%20", " ")
        .replaceAll("%5C20", " ")
        .replaceAll("%5C", " ")
        .replaceAll("_", " ")
        .replaceAll("oldhindisongs", " ")
        .replaceAll("Durander", " ")
        .replaceAll("talwinder", " ")
        .replaceAll("songspun", " ")
        .replaceAll("Kis-kum", " ")
        .replaceAll("songs", " ")
        .replaceAll("Atef", " ")
        .replaceAll("Udi-Nara", " ")
        .replaceAll("UNFAK-Songs", " ")
        .replaceAll("M.R", " ")
        .replaceAll("RFAK", " ")
        .replaceAll("-", " ")
        .replaceAll("y2mate.com", " ")
        
        document.querySelector(".songinfo").innerHTML = songName;
        document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
    }

async function displayalbums() {
    // 1️⃣ Fetch the /songs folder HTML
    const res = await fetch("http://127.0.0.1:3000/songs/");
    const html = await res.text();

    // 2️⃣ Create a temporary div to parse links
    const div = document.createElement("div");
    div.innerHTML = html;

    const anchors = div.getElementsByTagName("a");
    const cardContainer = document.querySelector(".card-container");

    // 3️⃣ Loop through each anchor
    for (let a of anchors) {
        // Decode %5C and convert \  /
        const cleanHref = decodeURIComponent(a.getAttribute("href")).replaceAll("\\", "/");

        // Only process folders skip mp3 files
        if (cleanHref.includes("/songs/") && !cleanHref.endsWith(".mp3")) {


            const parts = cleanHref.split("/").filter(Boolean);
            const folder = parts[parts.length - 1];
            
            try {

                const infoRes = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);
                const info = await infoRes.json();
                
                cardContainer.innerHTML += `
                    <div data-folder="${folder}" class="card">
                        <div class="play">
                        <img height="45px" src="img/play-button-green-icon.svg" alt="">
                        </div>
                        <img src="/songs/${folder}/cover.jpg" alt="">
                        <h2>${info.title}</h2>
                        <p>${info.description}</p>
                    </div>
                `;

            } catch (err) {
                console.log("info.json missing for folder:", folder, err);
            }
        }
    }

    
    //lOAD THE PLYLIST When ever the card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async items => {
            await getsongs(`songs/${items.currentTarget.dataset.folder}`);
            playMusic(songs[0])

            
            
        })
    })
}


async function main() {
    // get the list of all songs
    await getsongs("songs/Atef-songs")

    playMusic(songs[0], true)


    // Display all the albums
    displayalbums()

    // Attach even listener to play next and previous songs btns
    play.addEventListener("click", () => {
        if (currentsongs.paused) {
            currentsongs.play()
            play.src = "img/pause.svg"
        }
        else {
            currentsongs.pause();
            play.src = "img/play.svg"
        }
    })
    
    currentsongs.addEventListener("timeupdate", () => {

        document.querySelector(".songtime").innerHTML = `${formatTime(currentsongs.currentTime)} / ${formatTime(currentsongs.duration)}`
        document.querySelector(".circle").style.left = (currentsongs.currentTime / currentsongs.duration) * 100 + "%";
    })

    // add evemtlister to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentsongs.currentTime = (currentsongs.duration) * percent / 100;
    })

    // add evem;loistner for hambuirger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    })

    // add even for clos button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    })

    // add event lsitenrer to pre and next
    pre.addEventListener("click", () => {

        let index = songs.indexOf(currentsongs.src.split("/").slice(-1)[0])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1]);
        }
    })

    next.addEventListener("click", () => {

        let index = songs.indexOf(currentsongs.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1]);
        }
    })
    // add an event kiste to volume
    document.querySelector(".volume").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        currentsongs.volume = parseInt(e.target.value) / 100;
    })

// add event listener to mute the track
document.querySelector(".volume img").addEventListener("click",e=>{
   
    if(e.target.src.includes("volume.svg"))
    {
         e.target.src = e.target.src.replace("volume.svg" , "mute.svg")
        currentsongs.volume = 0;
         document.querySelector(".volume").getElementsByTagName("input")[0].value = 0;
    }
    else{
         e.target.src = e.target.src.replace("mute.svg" , "volume.svg")
        currentsongs.volume = 0.25;
         document.querySelector(".volume").getElementsByTagName("input")[0].value = 25;
    }
    
})






}

main();
