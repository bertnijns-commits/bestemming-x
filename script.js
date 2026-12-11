const totalScores = {};
let revealIndex = 0;
let revealRanking = [];

const players = [];
let destination = null;

let map;
let guessMarker = null;
let selectedGuess = null;

let currentRound = 1;
let currentPlayer = 0;

let gameFinished = false;

const guesses = [[], [], []];

const playerInput = document.getElementById("playerName");
const addPlayerBtn = document.getElementById("addPlayer");

const playerList = document.getElementById("playerList");

const destinationInput =
    document.getElementById("destinationSearch");

const searchBtn =
    document.getElementById("searchDestination");

const destinationResults =
    document.getElementById("destinationResults");

const startBtn =
    document.getElementById("startGame");

const gameScreen =
    document.getElementById("gameScreen");

const finalResults =
    document.getElementById("finalResults");

const winnerBanner =
    document.getElementById("winnerBanner");

const destinationReveal =
    document.getElementById("destinationReveal");

const resultsScreen =
    document.getElementById("resultsScreen");

const confirmBtn =
    document.getElementById("confirmGuess");

const playerTurn =
    document.getElementById("playerTurn");

const roundInfo =
    document.getElementById("roundInfo");

addPlayerBtn.addEventListener("click", () => {

    const name = playerInput.value.trim();

    if (!name) return;

    players.push(name);

    playerInput.value = "";

    renderPlayers();

    updateStartButton();
});

function renderPlayers() {

    playerList.innerHTML = "";

    players.forEach(player => {

        const div = document.createElement("div");

        div.className = "player-chip";

        div.textContent = player;

        playerList.appendChild(div);
    });
}

searchBtn.addEventListener("click", async () => {

    const query = destinationInput.value.trim();

    if (!query) return;

    destinationResults.innerHTML =
        "Zoeken...";

    const url =
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}`;

    const response = await fetch(url);

    const results = await response.json();

    destinationResults.innerHTML = "";

    results.slice(0, 5).forEach(place => {

        const button =
            document.createElement("button");

        button.textContent =
            place.display_name;

        button.addEventListener("click", () => {

            destination = {
                name: place.display_name,
                lat: parseFloat(place.lat),
                lon: parseFloat(place.lon)
            };

            destinationResults.innerHTML =
                "<b>Bestemming geselecteerd.</b>";

            updateStartButton();
        });

        destinationResults.appendChild(button);
    });
});

function updateStartButton() {

    startBtn.disabled =
        players.length === 0 ||
        destination === null;
}

startBtn.addEventListener("click", startGame);

function startGame() {

    const setupScreen =
        document.getElementById("setupScreen");

    setupScreen.style.display = "none";

    gameScreen.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    initMap();
    updateTurnDisplay();

}

function initMap() {

    map = L.map("map").setView(
        [51.2, 4.5],
        7
    );

    L.tileLayer(
    "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
        {
            attribution:
                "© OpenStreetMap"
        }
    ).addTo(map);

    map.on("click", event => {

        selectedGuess = event.latlng;

        if (guessMarker) {
            map.removeLayer(guessMarker);
        }

        guessMarker =
            L.marker(event.latlng)
            .addTo(map);

        confirmBtn.disabled = false;
    });
}

function updateTurnDisplay() {

    roundInfo.textContent =
        `RONDE ${currentRound} VAN 3`;

    playerTurn.textContent =
        `Aan de beurt: ${players[currentPlayer]}`;
}

confirmBtn.addEventListener(
    "click",
    confirmGuess
);
function calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371;

    const dLat =
        (lat2 - lat1) * Math.PI / 180;

    const dLon =
        (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) *
        Math.sin(dLat / 2) +

        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *

        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c =
        2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

    return R * c;
}
function confirmGuess() {

    if (!selectedGuess) return;

    const distance = calculateDistance(
    selectedGuess.lat,
    selectedGuess.lng,
    destination.lat,
    destination.lon
);
console.log(
    "Voor toevoegen:",
    guesses
);
guesses[currentRound - 1].push({
    player: players[currentPlayer],
    lat: selectedGuess.lat,
    lon: selectedGuess.lng,
    distance: distance
});



currentPlayer++;

   

    if (guessMarker) {
        map.removeLayer(guessMarker);
        guessMarker = null;
    }

    selectedGuess = null;

    confirmBtn.disabled = true;

    map.setView(
        [51.2, 4.5],
        7
    );

    if (currentPlayer < players.length) {

    updateTurnDisplay();

    document
    .getElementById("map")
    .scrollIntoView({
        behavior: "smooth"
    });

    return;
}

    const roundResults =
    guesses[currentRound - 1]
    .sort((a,b)=>
        a.distance - b.distance
    );

let message =
    `🏆 Winnaar ronde ${currentRound}\n\n`;

roundResults.forEach((result,index)=>{


  message +=
`${index + 1}. ${result.player} - ${result.distance.toFixed(1)} km\n`;
});

alert(message);

currentRound++;

currentPlayer = 0;

if(currentRound <= 3){

    saveGame();
   
    updateTurnDisplay();

    return;
}

updateTurnDisplay();

if(currentRound > 3){

    gameFinished = true;

    saveGame();

    let eindstand =
    guesses[2]
    .sort((a,b)=>
        a.distance - b.distance
    );
revealRanking =
    [...eindstand].reverse();

revealIndex = 0;

    let revealPosition = 0;

let reversedRanking =
    [...eindstand].reverse();
   
    let bericht =
        "🏆 EINDKLASSEMENT\n\n";

    eindstand.forEach((speler,index)=>{

    bericht +=
        `${index+1}. ${speler.player} - ${speler.distance.toFixed(1)} km\n`;

});
console.log(
    "eindstand:",
    eindstand
);
console.log(
    "guesses[2]:",
    guesses[2]
);
if(eindstand.length > 0){

    bericht +=
    `\n\n🏆 WINNAAR BESTEMMING X:\n${eindstand[0].player}`;

}
bericht +=
    `\n\n📍 Bestemming X was:\n${destination.name}`;    

revealRanking =
    [...eindstand]
    .reverse();

revealIndex = 0;

gameScreen.classList.add("hidden");

resultsScreen.classList.remove("hidden");

let html = "";

finalResults.innerHTML = "";

winnerBanner.innerHTML =
`
<button id="showWinnerBtn">
🏆 Toon winnaar
</button>
`;
document
.getElementById("showWinnerBtn")
.addEventListener(
    "click",
    () => {

        winnerBanner.innerHTML =
        `
        🏆 ${eindstand[0].player}
        wint Bestemming X!
        `;

    }
);

destinationReveal.innerHTML =
`
<button id="showDestinationBtn">
📍 Onthul Bestemming X
</button>

<div id="destinationInfo"></div>
`;
    
document
.getElementById("showDestinationBtn")
.addEventListener(
    "click",
    () => {

        console.log("kaart wordt opgebouwd");
const oudeMap =
document.getElementById("destinationMap");

if(oudeMap){

    oudeMap.remove();

}
document
.getElementById("destinationInfo")
.innerHTML =
`
<h3>📍 Bestemming X</h3>
<p>${destination.name}</p>
`;

document
.getElementById("destinationInfo")
.insertAdjacentHTML(
    "beforeend",
    `
    <div id="destinationMap"
         style="
            height:400px;
            width:100%;
            margin-top:15px;
            border-radius:10px;
         ">
    </div>
    `
);
console.log(
    "destinationMap:",
    document.getElementById("destinationMap")
);
        const mapDiv =
        document.getElementById(
            "destinationMap"
        );

        mapDiv.style.display =
            "block";
        mapDiv.style.width = "100%";
        mapDiv.style.height = "400px";

        const revealMap =
        L.map("destinationMap")
        .setView(
            [
                destination.lat,
                destination.lon
            ],
            10
        );

L.tileLayer(
    "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    {
        attribution:
        "© OpenStreetMap"
    }
).addTo(revealMap);

const destinationMarker =
L.marker([
    destination.lat,
    destination.lon
]).addTo(revealMap);
setTimeout(() => {
    revealMap.invalidateSize();
}, 500);
destinationMarker.bindPopup(
    "📍 Bestemming X"
);

guesses[2].forEach((guess, index) => {
const colors = [
    "gold",
    "dodgerblue",
    "limegreen",
    "orange",
    "crimson",
    "purple"
];
    console.log(guess);
    const initial =
guess.player.charAt(0).toUpperCase();

const playerIcon =
L.divIcon({
    className: "player-marker",
    html:
        `<div class="player-letter"
            style="background:${colors[index % colors.length]};">
            ${initial}
        </div>`,
    iconSize: [30, 30]
});

const playerMarker =
L.marker(
    [
        guess.lat,
        guess.lon
    ],
    {
        icon: playerIcon
    }
).addTo(revealMap);

    playerMarker.bindPopup(
        guess.player +
        " - " +
        guess.distance.toFixed(1) +
        " km"
    );

    L.polyline(
        [
            [
                guess.lat,
                guess.lon
            ],
            [
                destination.lat,
                destination.lon
            ]
        ],
        {
            color: "gold",
            weight: 3
        }
    ).addTo(revealMap);

});
const bounds = [];

bounds.push([
    destination.lat,
    destination.lon
]);

guesses[2].forEach((guess) => {

    bounds.push([
        guess.lat,
        guess.lon
    ]);

});

revealMap.fitBounds(
    bounds,
    {
        padding: [80, 80],
        maxZoom: 8
    }
);
    }
);

updateTurnDisplay();

console.log(
    "functie geladen"
);
function revealNextPlayer(){
console.log("revealNextPlayer werkt");
    console.log(
    "Klik",
    revealIndex,
    revealRanking.length
);
    if(
        revealIndex >=
        revealRanking.length
    ){
        return;
    }

    const speler =
        revealRanking[revealIndex];

    const plaats =
        revealRanking.length -
        revealIndex;

    finalResults.innerHTML +=
    `
    <div class="final-rank ${plaats === 1 ? 'winner-rank' : ''}">

        <h3>
            Plaats ${plaats}
        </h3>

        <b>
            ${speler.player}
        </b>

        <p>
            ${speler.distance.toFixed(1)} km
        </p>

    </div>
    `;

    revealIndex++;

}
const nextRevealBtn =
document.getElementById(
    "nextRevealBtn"
);

if(nextRevealBtn){

    nextRevealBtn.addEventListener(
        "click",
        revealNextPlayer
    );

}

const newGameBtn =
document.getElementById(
    "newGameBtn"
);

if(newGameBtn){

  newGameBtn.addEventListener(
    "click",
    () => {

        localStorage.removeItem(
            "bestemmingX"
        );

        location.reload();

    }
);

}

}

}

function saveGame(){
    console.log("saveGame wordt uitgevoerd");
    console.log(
    "Opslaan:",
    currentRound,
    currentPlayer
);

    const gameData = {
        players,
        destination,
        guesses,
        currentRound,
        currentPlayer,
        gameFinished
    };

    localStorage.setItem(
        "bestemmingX",
        JSON.stringify(gameData)
    );
console.log(
    localStorage.getItem("bestemmingX")
);

}

function loadGame(){

    console.log("loadGame gestart");
    console.log(
    "Guesses geladen:",
    guesses
);

    const saved =
    localStorage.getItem(
        "bestemmingX"
    );

    if(!saved){
        return;
    }

    const gameData =
    JSON.parse(saved);
if(gameData.gameFinished){
window.scrollTo(0,0);

    document
.getElementById("setupScreen")
.style.display = "none";
    resultsScreen.classList.remove(
        "hidden"
    );
winnerBanner.innerHTML =
`
<button id="showWinnerBtn">
🏆 Toon winnaar
</button>
`;

destinationReveal.innerHTML =
`
<button id="showDestinationBtn">
📍 Onthul Bestemming X
</button>

<div id="destinationInfo"></div>
`;

let eindstand =
    [...gameData.guesses[2]]
    .sort((a,b)=>
        a.distance - b.distance
    );
revealRanking =
    [...eindstand]
    .reverse();

revealIndex = 0;
const nextRevealBtn =
document.getElementById(
    "nextRevealBtn"
);

if(nextRevealBtn){

    nextRevealBtn.onclick = () => {

        console.log(
            "Klik",
            revealIndex,
            revealRanking.length
        );

        if(
            revealIndex >=
            revealRanking.length
        ){
            return;
        }

        const speler =
            revealRanking[revealIndex];

        const plaats =
            revealRanking.length -
            revealIndex;

        finalResults.innerHTML +=
        `
        <div class="final-rank ${plaats === 1 ? 'winner-rank' : ''}">
            <h3>
                Plaats ${plaats}
            </h3>

            <b>
                ${speler.player}
            </b>

            <p>
                ${speler.distance.toFixed(1)} km
            </p>

        </div>
        `;

        revealIndex++;

    };

}
document
.getElementById("showWinnerBtn")
.addEventListener(
    "click",
    () => {

        winnerBanner.innerHTML =
        `🏆 ${eindstand[0].player}
        wint Bestemming X!`;

    }
);

document
.getElementById("showDestinationBtn")
.addEventListener(
    "click",
    () => {

        document
        .getElementById("destinationInfo")
        .innerHTML =
        `
        <h3>📍 Bestemming X</h3>
        <p>${gameData.destination.name}</p>

        <div
            id="destinationMap"
            style="
                height:400px;
                margin-top:15px;
                border-radius:10px;
            ">
        </div>
        `;

 const mapDiv =
document.getElementById(
    "destinationMap"
);

mapDiv.style.display = "block";
mapDiv.style.width = "100%";
mapDiv.style.height = "400px";

console.log(
    "display:",
    window.getComputedStyle(mapDiv).display
);
 console.log(
    document.getElementById("destinationMap")
);
        const revealMap =
        L.map("destinationMap")
        .setView(
            [
                gameData.destination.lat,
                gameData.destination.lon
            ],
            10
        );

        L.tileLayer(
            "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
            {
                attribution:
                    "© OpenStreetMap"
            }
        ).addTo(revealMap);

        L.marker([
            gameData.destination.lat,
            gameData.destination.lon
        ]).addTo(revealMap);
        revealMap.invalidateSize();
       gameData.guesses[2].forEach((guess, index) => {

    const colors = [
        "gold",
        "dodgerblue",
        "limegreen",
        "orange",
        "crimson",
        "purple"
    ];

    const initial =
        guess.player.charAt(0).toUpperCase();

    const playerIcon =
    L.divIcon({
        className: "player-marker",
        html:
            `<div class="player-letter"
                style="background:${colors[index % colors.length]};">
                ${initial}
             </div>`,
        iconSize: [30, 30]
    });

    const playerMarker =
    L.marker(
        [guess.lat, guess.lon],
        { icon: playerIcon }
    ).addTo(revealMap);

    playerMarker.bindPopup(
        guess.player +
        " - " +
        guess.distance.toFixed(1) +
        " km"
    );

});
gameData.guesses[2].forEach((guess) => {

    L.polyline(
        [
            [guess.lat, guess.lon],
            [
                gameData.destination.lat,
                gameData.destination.lon
            ]
        ],
        {
            color: "gold",
            weight: 3
        }
    ).addTo(revealMap);

});
const bounds = [];

bounds.push([
    gameData.destination.lat,
    gameData.destination.lon
]);

gameData.guesses[2].forEach((guess) => {

    bounds.push([
        guess.lat,
        guess.lon
    ]);

});

revealMap.fitBounds(
    bounds,
    {
        padding: [80, 80],
        maxZoom: 8
    }
);
    }
);

gameScreen.classList.add(
    "hidden"
);

return;

}

console.log(
    "Ronde 3 gokken:",
    gameData.guesses[2].length
);

console.log(
    "Aantal spelers:",
    gameData.players.length
);

        players.length = 0;

    gameData.players.forEach(
        player => players.push(player)
    );
    currentPlayer =
    gameData.currentPlayer;
if(currentPlayer >= players.length){

    currentPlayer = 0;

}

    destination =
    gameData.destination;

guesses[0] = [...gameData.guesses[0]];
guesses[1] = [...gameData.guesses[1]];
guesses[2] = [...gameData.guesses[2]];

    let eindstand =
    [...gameData.guesses[2]]
    .sort((a,b)=>
        a.distance - b.distance
    );

revealRanking =
    [...eindstand].reverse();

revealIndex = 0;
console.log(revealRanking);

finalResults.innerHTML = "";

    console.log(gameData);


console.log(
    "Geladen:",
    currentRound,
    currentPlayer
);

document
.getElementById("setupScreen")
.style.display = "none";

gameScreen.classList.remove(
    "hidden"
);
initMap();

document
.getElementById("setupScreen")
.style.display = "none";



    currentRound =
    gameData.currentRound;


    console.log(
    "Hersteld:",
    currentRound,
    currentPlayer,
    players[currentPlayer]
);
console.log(players);
console.log(currentPlayer);
    updateTurnDisplay();
    
}
console.log("VOOR WINDOW ONLOAD");
window.onload = function(){

    const loadGameBtn =
    document.getElementById(
        "loadGameBtn"
    );

    console.log(
        "Knop gevonden:",
        loadGameBtn
    );

    if(loadGameBtn){

        loadGameBtn.addEventListener(
    "click",
    loadGame
);

        console.log(
            "Laadknop gekoppeld"
        );

    }

};
console.log("NA WINDOW ONLOAD");
console.log(
    "loadGame type:",
    typeof loadGame
);

console.log("EINDE SCRIPT BEREIKT");
const introScreen =
document.getElementById(
    "introScreen"
);

const startIntroBtn =
document.getElementById(
    "startIntroBtn"
);

const introVideo =
document.getElementById(
    "introVideo"
);

if(startIntroBtn){

    startIntroBtn.addEventListener(
        "click",
        () => {

            startIntroBtn.style.display =
                "none";

            introVideo.style.display =
                "block";

            introVideo.play();

        }
    );

}

if(introVideo){

    introVideo.addEventListener(
        "ended",
        () => {

            introScreen.style.display =
                "none";

            document
            .getElementById("setupScreen")
            .style.display =
                "block";

        }
    );

}