document.addEventListener('DOMContentLoaded', function() {
    // Elementi del DOM
    const siteNameInput = document.getElementById('siteName');
    const siteUrlInput = document.getElementById('siteUrl');
    const siteDescriptionInput = document.getElementById('siteDescription');
    const saveBtn = document.getElementById('saveBtn');
    const clearBtn = document.getElementById('clearBtn');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const videoList = document.getElementById('videoList');
    const sitesList = document.getElementById('sitesList');
    const typeButtons = document.querySelectorAll('.type-btn');
    const mobileMenuButtons = document.querySelectorAll('.mobile-menu-btn');
    
    // Elementi del player radio
    const playBtn = document.getElementById('play-btn');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValue = document.getElementById('volume-value');
    const playerStatus = document.getElementById('player-status');
    const currentStation = document.getElementById('current-station');
    const stationNameInput = document.getElementById('stationName');
    const stationUrlInput = document.getElementById('stationUrl');
    const addStationBtn = document.getElementById('addStationBtn');
    const stationsList = document.getElementById('stationsList');
    
    // Variabili per il player radio
    let audioPlayer = new Audio();
    let isPlaying = false;
    let currentStationUrl = '';
    let currentStationName = '';
    let savedStations = JSON.parse(localStorage.getItem('savedStations')) || [];
    
    // Carica i link salvati dal localStorage
    let savedLinks = JSON.parse(localStorage.getItem('savedLinks')) || [];
    
    // Tipo di contenuto selezionato (video o sito)
    let selectedType = 'video';
    
    // Imposta il tipo di contenuto
    typeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            typeButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedType = this.getAttribute('data-type');
        });
    });
    
    // Menu mobile - navigazione tra sezioni
    mobileMenuButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            
            // Nascondi tutte le sezioni
            document.querySelectorAll('.input-section, .video-section, .sites-section').forEach(section => {
                section.style.display = 'none';
            });
            
            // Mostra la sezione selezionata
            if (targetId === 'input-section') {
                document.getElementById('input-section').style.display = 'block';
                document.getElementById('content-section').style.display = 'none';
            } else {
                document.getElementById('input-section').style.display = 'none';
                document.getElementById('content-section').style.display = 'block';
                
                if (targetId === 'video-section') {
                    document.getElementById('video-section').style.display = 'block';
                    document.getElementById('sites-section').style.display = 'none';
                } else if (targetId === 'sites-section') {
                    document.getElementById('video-section').style.display = 'none';
                    document.getElementById('sites-section').style.display = 'block';
                } else if (targetId === 'radio-section') {
                    // Scroll alla sezione radio
                    document.getElementById('input-section').scrollIntoView({ behavior: 'smooth' });
                }
            }
            
            // Aggiorna il menu attivo
            mobileMenuButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Funzione per migliorare il caricamento delle immagini
    function enhanceImageLoading() {
        const images = document.querySelectorAll('.youtube-thumbnail');
        
        images.forEach(img => {
            if (img.complete) {
                img.classList.add('loaded');
            } else {
                img.addEventListener('load', function() {
                    this.classList.add('loaded');
                });
                
                img.addEventListener('error', function() {
                    this.style.display = 'none';
                    const placeholder = this.nextElementSibling;
                    if (placeholder && placeholder.classList.contains('thumbnail-placeholder')) {
                        placeholder.style.display = 'flex';
                    }
                });
            }
        });
    }
    
    // Inizializza il player radio
    function initRadioPlayer() {
        // Aggiorna il valore del volume
        volumeValue.textContent = volumeSlider.value + '%';
        
        // Imposta il volume iniziale
        audioPlayer.volume = volumeSlider.value / 100;
        
        // Aggiorna il volume quando cambia lo slider
        volumeSlider.addEventListener('input', function() {
            audioPlayer.volume = this.value / 100;
            volumeValue.textContent = this.value + '%';
        });
        
        // Gestisci gli eventi del player audio
        audioPlayer.addEventListener('play', function() {
            playerStatus.textContent = 'In riproduzione';
            playBtn.textContent = '⏸';
            isPlaying = true;
        });
        
        audioPlayer.addEventListener('pause', function() {
            playerStatus.textContent = 'In pausa';
            playBtn.textContent = '▶';
            isPlaying = false;
        });
        
        audioPlayer.addEventListener('ended', function() {
            playerStatus.textContent = 'Fermato';
            playBtn.textContent = '▶';
            isPlaying = false;
        });
        
        audioPlayer.addEventListener('error', function() {
            playerStatus.textContent = 'Errore di riproduzione';
            playBtn.textContent = '▶';
            isPlaying = false;
            alert('Impossibile riprodurre la stazione radio. Verifica l\'URL del flusso.');
        });
        
        // Carica le stazioni salvate
        displayStations();
    }
    
    // Funzione per visualizzare le stazioni radio salvate
    function displayStations() {
        if (savedStations.length === 0) {
            stationsList.innerHTML = '<div class="empty-message">Nessuna stazione salvata. Aggiungi la tua prima stazione radio!</div>';
            return;
        }
        
        stationsList.innerHTML = '';
        savedStations.forEach((station, index) => {
            const stationElement = document.createElement('div');
            stationElement.className = 'station-item';
            if (station.url === currentStationUrl) {
                stationElement.classList.add('active');
            }
            
            stationElement.innerHTML = `
                <div>${station.name}</div>
                <div class="station-item-actions">
                    <button class="station-btn btn-radio play-station-btn" data-index="${index}">Ascolta</button>
                    <button class="station-btn btn-danger delete-station-btn" data-index="${index}">Elimina</button>
                </div>
            `;
            
            stationsList.appendChild(stationElement);
        });
        
        // Aggiungi event listener per i pulsanti
        document.querySelectorAll('.play-station-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                playStation(savedStations[index].url, savedStations[index].name);
            });
        });
        
        document.querySelectorAll('.delete-station-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                deleteStation(index);
            });
        });
    }
    
    // Funzione per riprodurre una stazione radio
    function playStation(url, name) {
        if (isPlaying && currentStationUrl === url) {
            // Se già in riproduzione, metti in pausa
            audioPlayer.pause();
        } else {
            // Altrimenti, riproduci la nuova stazione
            audioPlayer.src = url;
            audioPlayer.play();
            currentStationUrl = url;
            currentStationName = name;
            currentStation.textContent = name;
            
            // Aggiorna lo stato delle stazioni
            document.querySelectorAll('.station-item').forEach(item => {
                item.classList.remove('active');
            });
            event.target.closest('.station-item').classList.add('active');
        }
    }
    
    // Funzione per aggiungere una stazione radio
    function addStation() {
        const name = stationNameInput.value.trim();
        const url = stationUrlInput.value.trim();
        
        if (!name || !url) {
            alert('Inserisci sia il nome che l\'URL della stazione radio!');
            return;
        }
        
        // Verifica che l'URL inizi con http:// o https://
        const validUrl = url.startsWith('http://') || url.startsWith('https://') 
            ? url 
            : 'https://' + url;
        
        const newStation = {
            name: name,
            url: validUrl
        };
        
        savedStations.push(newStation);
        localStorage.setItem('savedStations', JSON.stringify(savedStations));
        
        // Pulisci i campi
        stationNameInput.value = '';
        stationUrlInput.value = '';
        
        // Aggiorna la lista
        displayStations();
        
        alert('Stazione radio aggiunta con successo!');
    }
    
    // Funzione per eliminare una stazione radio
    function deleteStation(index) {
        if (confirm('Sei sicuro di voler eliminare questa stazione radio?')) {
            // Se la stazione che stiamo eliminando è quella corrente, ferma la riproduzione
            if (savedStations[index].url === currentStationUrl) {
                audioPlayer.pause();
                currentStationUrl = '';
                currentStationName = '';
                currentStation.textContent = 'Nessuna stazione selezionata';
            }
            
            savedStations.splice(index, 1);
            localStorage.setItem('savedStations', JSON.stringify(savedStations));
            displayStations();
        }
    }
    
    // Funzione per salvare i link
    function saveLink() {
        const name = siteNameInput.value.trim();
        const url = siteUrlInput.value.trim();
        const description = siteDescriptionInput.value.trim();
        
        if (!name) {
            alert('Inserisci almeno il titolo del contenuto!');
            return;
        }
        
        if (!url) {
            alert('Inserisci l\'indirizzo web!');
            return;
        }
        
        // Verifica che l'URL inizi con http:// o https://
        const validUrl = url.startsWith('http://') || url.startsWith('https://') 
            ? url 
            : 'https://' + url;
        
        const newLink = {
            id: Date.now(),
            name: name,
            url: validUrl,
            description: description,
            type: selectedType,
            date: new Date().toLocaleDateString('it-IT'),
            domain: extractDomain(validUrl)
        };
        
        savedLinks.unshift(newLink);
        localStorage.setItem('savedLinks', JSON.stringify(savedLinks));
        
        // Pulisci i campi di input
        siteNameInput.value = '';
        siteUrlInput.value = '';
        siteDescriptionInput.value = '';
        
        // Aggiorna la lista dei link
        displayLinks(savedLinks);
        
        alert('Contenuto salvato con successo!');
    }
    
    // Funzione per visualizzare i link
    function displayLinks(links) {
        const videos = links.filter(link => link.type === 'video');
        const sites = links.filter(link => link.type === 'sito');
        
        // Visualizza i video
        if (videos.length === 0) {
            videoList.innerHTML = '<div class="empty-message">Nessun video salvato. Aggiungi il tuo primo video!</div>';
        } else {
            videoList.innerHTML = '';
            videos.forEach(video => {
                const videoElement = createLinkElement(video, 'video');
                videoList.appendChild(videoElement);
            });
        }
        
        // Visualizza i siti
        if (sites.length === 0) {
            sitesList.innerHTML = '<div class="empty-message">Nessun sito salvato. Aggiungi il tuo primo sito!</div>';
        } else {
            sitesList.innerHTML = '';
            sites.forEach(site => {
                const siteElement = createLinkElement(site, 'sito');
                sitesList.appendChild(siteElement);
            });
        }
        
        // Migliora il caricamento delle immagini
        setTimeout(enhanceImageLoading, 100);
    }
    
    // Funzione per creare un elemento link
    function createLinkElement(link, type) {
        const linkElement = document.createElement('div');
        linkElement.className = `link-item ${type}-item`;
        
        let previewHtml = '';
        let faviconHtml = '';
        
        if (type === 'video') {
            // Anteprima video YouTube con fallback
            const videoId = extractYouTubeId(link.url);
            if (videoId) {
                previewHtml = `
                    <div class="thumbnail-container">
                        <img 
                            src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" 
                            alt="Anteprima video" 
                            class="youtube-thumbnail"
                            loading="lazy"
                        >
                        <div class="thumbnail-placeholder" style="display: none;">
                            <i class="fab fa-youtube"></i>
                            <span>Anteprima non disponibile</span>
                        </div>
                    </div>
                `;
            } else {
                previewHtml = `
                    <div class="thumbnail-container">
                        <div class="thumbnail-placeholder">
                            <i class="fab fa-youtube"></i>
                            <span>Anteprima non disponibile</span>
                        </div>
                    </div>
                `;
            }
            faviconHtml = `<i class="fab fa-youtube"></i>`;
        } else if (type === 'sito') {
            // Anteprima sito web con favicon
            const domain = link.domain;
            const iconClass = getIconForDomain(domain);
            faviconHtml = `<i class="${iconClass}"></i>`;
            
            previewHtml = `
                <div class="site-preview">
                    <div class="site-icon">
                        <i class="${iconClass}"></i>
                    </div>
                    <div class="site-info">
                        <div>${link.name}</div>
                        <div class="site-domain">${domain}</div>
                    </div>
                </div>
            `;
        }
        
        linkElement.innerHTML = `
            ${previewHtml}
            <div class="link-header">
                <a href="${link.url}" target="_blank" class="link-title">
                    ${faviconHtml}
                    ${link.name}
                </a>
                <div class="link-actions">
                    <button class="btn btn-danger delete-btn" data-id="${link.id}">Elimina</button>
                </div>
            </div>
            <span class="show-url" onclick="this.nextElementSibling.style.display='block'; this.style.display='none'">Mostra URL</span>
            <div class="link-url">${link.url}</div>
            ${link.description ? `<div class="link-description">${link.description}</div>` : ''}
            <div class="link-date">Aggiunto il: ${link.date}</div>
        `;
        
        // Aggiungi event listener per il pulsante di eliminazione
        const deleteBtn = linkElement.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            deleteLink(id);
        });
        
        return linkElement;
    }
    
    // Funzione per estrarre il dominio da un URL
    function extractDomain(url) {
        try {
            const domain = new URL(url).hostname.replace('www.', '');
            return domain;
        } catch (e) {
            return url;
        }
    }
    
    // Funzione per ottenere l'icona appropriata per il dominio
    function getIconForDomain(domain) {
        const iconMap = {
            'youtube.com': 'fab fa-youtube',
            'facebook.com': 'fab fa-facebook',
            'twitter.com': 'fab fa-twitter',
            'instagram.com': 'fab fa-instagram',
            'linkedin.com': 'fab fa-linkedin',
            'reddit.com': 'fab fa-reddit',
            'pinterest.com': 'fab fa-pinterest',
            'tiktok.com': 'fab fa-tiktok',
            'whatsapp.com': 'fab fa-whatsapp',
            'telegram.org': 'fab fa-telegram',
            'discord.com': 'fab fa-discord',
            'spotify.com': 'fab fa-spotify',
            'netflix.com': 'fab fa-netflix',
            'amazon.com': 'fab fa-amazon',
            'ebay.com': 'fab fa-ebay',
            'paypal.com': 'fab fa-paypal',
            'github.com': 'fab fa-github',
            'gitlab.com': 'fab fa-gitlab',
            'stackoverflow.com': 'fab fa-stack-overflow',
            'medium.com': 'fab fa-medium',
            'wordpress.com': 'fab fa-wordpress',
            'wikipedia.org': 'fab fa-wikipedia-w',
            'google.com': 'fab fa-google',
            'apple.com': 'fab fa-apple',
            'microsoft.com': 'fab fa-microsoft',
            'deepseek.com': 'fas fa-robot',
            'deepseek.ai': 'fas fa-robot'
        };
        
        for (const [key, value] of Object.entries(iconMap)) {
            if (domain.includes(key)) {
                return value;
            }
        }
        
        // Icona predefinita per siti sconosciuti
        return 'fas fa-globe';
    }
    
    // Funzione per estrarre l'ID da un URL YouTube
    function extractYouTubeId(url) {
        const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[7].length === 11) ? match[7] : false;
    }
    
    // Funzione per eliminare un link
    function deleteLink(id) {
        if (confirm('Sei sicuro di voler eliminare questo contenuto?')) {
            savedLinks = savedLinks.filter(link => link.id !== id);
            localStorage.setItem('savedLinks', JSON.stringify(savedLinks));
            displayLinks(savedLinks);
        }
    }
    
    // Funzione per cercare tra i link
    function searchLinks() {
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm === '') {
            displayLinks(savedLinks);
            return;
        }
        
        const filteredLinks = savedLinks.filter(link => 
            link.name.toLowerCase().includes(searchTerm) || 
            (link.description && link.description.toLowerCase().includes(searchTerm)) ||
            link.domain.toLowerCase().includes(searchTerm)
        );
        
        displayLinks(filteredLinks);
    }
    
    // Funzione per pulire i campi di input
    function clearFields() {
        siteNameInput.value = '';
        siteUrlInput.value = '';
        siteDescriptionInput.value = '';
    }
    
    // Event listeners
    saveBtn.addEventListener('click', saveLink);
    clearBtn.addEventListener('click', clearFields);
    searchInput.addEventListener('input', searchLinks);
    searchBtn.addEventListener('click', searchLinks);
    addStationBtn.addEventListener('click', addStation);
    playBtn.addEventListener('click', function() {
        if (currentStationUrl) {
            if (isPlaying) {
                audioPlayer.pause();
            } else {
                audioPlayer.play();
            }
        } else {
            alert('Seleziona prima una stazione radio!');
        }
    });
    
    // Permetti di salvare premendo Invio
    siteNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') saveLink();
    });
    
    siteUrlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') saveLink();
    });
    
    // Inizializza il player radio
    initRadioPlayer();
    
    // Carica i link salvati all'avvio
    displayLinks(savedLinks);
    
    // Nascondi il menu mobile su desktop
    if (window.innerWidth >= 768) {
        document.querySelector('.mobile-menu').style.display = 'none';
    }
});