/**
 * Web Music Player Logic
 */

// 1. Song Data Structure
const songs = [
    {
        title: "Apne Upro",
        artist: "Christian Worship",
        src: "Apy-Upro-18.mp3.mp3",
        cover: "https://images.unsplash.com/photo-1507692049790-de58290a4334?q=80&w=300&h=300&auto=format&fit=crop",
        duration: "5:20",
        lyrics: "Apne upro, Khuda ka saya\nHumesha rahega, humare saath\nUsne humein, hai bachaya\nZindagi di hai, apne haath\n\nHallelujah, geet gayeinge\nKhushi se hum, jhum jayeinge"
    },
    {
        title: "Sab Waade Mere Khudaawand Ke",
        artist: "Zinda Khuda",
        src: "Sab-Waade-Mere-Khudaawand-Ke_Zinda-Khuda-Ka-Vaada.mp3",
        cover: "https://images.unsplash.com/photo-1519834785169-98be25ec3f84?q=80&w=300&h=300&auto=format&fit=crop",
        duration: "6:15",
        lyrics: "Sab waade mere Khudaawand ke\nHaan aur Ameen mein pure hote hain\nZinda Khuda ka vaada hai\nWo kabhi humein na chorega\n\nVishwas rakho, uski baaton par\nWo raasta dikhayega, andhero mein"
    },
    {
        title: "Ruh Aur Sachai Se Parastish",
        artist: "Christian Worship",
        src: "Worship-Songs_Ruh-Aur-Sachai-Se-Parastish.mp3.mp3",
        cover: "https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=300&h=300&auto=format&fit=crop",
        duration: "5:40",
        lyrics: "Ruh aur sachai se, parastish kareinge\nKhuda ke huzoor mein, hum jhuk jayeinge\nWo hi hai maalik, wo hi hai rab\nUsi ki ibadat, kareinge hum ab\n\nDil se pukaro, uska muqaddas naam\nUsi mein hai mukti, usi mein aaraam"
    }
];

// 2. State Management
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

// 3. DOM Elements
const audio = document.getElementById('audio-element');
const playBtn = document.getElementById('play-pause');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const shuffleBtn = document.getElementById('shuffle');
const repeatBtn = document.getElementById('repeat');
const title = document.getElementById('title');
const artist = document.getElementById('artist');
const cover = document.getElementById('cover');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const playlistContainer = document.getElementById('playlist');
const lyricsText = document.getElementById('lyrics-text');

/**
 * Loads a song into the player based on the index.
 * @param {number} index - The index of the song in the 'songs' array.
 */
function loadSong(index) {
    const song = songs[index];
    title.innerText = song.title;
    artist.innerText = song.artist;
    audio.src = song.src;
    cover.src = song.cover;
    durationEl.innerText = song.duration;
    
    // Update lyrics
    lyricsText.innerText = song.lyrics || "Lyrics not available for this song.";
    
    // Update active state in playlist
    updatePlaylistHighlighting(index);
}

/**
 * Toggles play and pause states.
 */
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    playIcon.classList.replace('fa-play', 'fa-pause');
    audio.play();
}

function pauseSong() {
    isPlaying = false;
    playIcon.classList.replace('fa-pause', 'fa-play');
    audio.pause();
}

/**
 * Switches to the previous song.
 */
function prevSong() {
    currentSongIndex--;
    if (currentSongIndex < 0) {
        currentSongIndex = songs.length - 1;
    }
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

/**
 * Switches to the next song.
 */
function nextSong() {
    if (isShuffle) {
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * songs.length);
        } while (newIndex === currentSongIndex && songs.length > 1);
        currentSongIndex = newIndex;
    } else {
        currentSongIndex++;
        if (currentSongIndex > songs.length - 1) {
            currentSongIndex = 0;
        }
    }
    loadSong(currentSongIndex);
    if (isPlaying) playSong();
}

/**
 * Logic when a song ends.
 */
function handleSongEnd() {
    if (isRepeat) {
        audio.currentTime = 0;
        playSong();
    } else {
        nextSong();
    }
}

/**
 * Toggles Shuffle mode.
 */
function toggleShuffle() {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
}

/**
 * Toggles Repeat mode.
 */
function toggleRepeat() {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
}

/**
 * Updates the progress bar and time display as the song plays.
 */
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;

    // Update progress bar value
    const progressPercent = (currentTime / duration) * 100;
    progressBar.value = progressPercent;

    // Update time display
    currentTimeEl.innerText = formatTime(currentTime);
    durationEl.innerText = formatTime(duration);
}

/**
 * Allows the user to seek a specific part of the song.
 */
function setProgress() {
    const duration = audio.duration;
    audio.currentTime = (progressBar.value / 100) * duration;
}

/**
 * Helper function to format seconds into M:SS.
 * @param {number} time - Time in seconds.
 * @returns {string} Formatted time.
 */
function formatTime(time) {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

/**
 * Updates the volume of the audio element.
 */
function updateVolume() {
    audio.volume = volumeSlider.value;
}

/**
 * Renders the playlist items into the UI.
 */
function renderPlaylist() {
    playlistContainer.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        if (index === currentSongIndex) li.classList.add('active');

        li.innerHTML = `
            <div class="item-info">
                <span class="item-title">${song.title}</span>
                <span class="item-artist">${song.artist}</span>
            </div>
            <span class="item-duration">${song.duration}</span>
        `;

        li.addEventListener('click', () => {
            currentSongIndex = index;
            loadSong(currentSongIndex);
            playSong();
        });

        playlistContainer.appendChild(li);
    });
}

/**
 * Updates which song is highlighted in the playlist UI.
 * @param {number} activeIndex - The current song index.
 */
function updatePlaylistHighlighting(activeIndex) {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === activeIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// 4. Event Listeners
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);

// Audio events
audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('ended', handleSongEnd); // Auto-play with Shuffle/Repeat logic

// Progress bar seeking
progressBar.addEventListener('input', setProgress);

// Volume control
volumeSlider.addEventListener('input', updateVolume);

// 5. Initial Load
loadSong(currentSongIndex);
renderPlaylist();