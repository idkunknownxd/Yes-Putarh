// Anime Tracker Application
class AnimeTracker {
    constructor() {
        this.animeData = [];
        this.filteredData = [];
        this.currentSearch = '';
        this.currentGenreFilter = 'all';
        this.currentSort = 'default';

        this.init();
    }

    // Initialize the application
    async init() {
        this.bindEvents();
        await this.loadAnimeData();
        this.populateGenreFilter();
        this.displayAnime(this.animeData);
        this.updateStats();
        this.hideLoading();
    }

    // Bind event listeners
    bindEvents() {
        const searchInput = document.getElementById('searchInput');
        const sortSelect = document.getElementById('sortSelect');
        const genreFilter = document.getElementById('genreFilter');

        // Search functionality with debouncing
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.currentSearch = e.target.value.toLowerCase();
                this.filterAndDisplayAnime();
            }, 300);
        });

        // Sort functionality
        sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.filterAndDisplayAnime();
        });

        // Genre filter functionality
        genreFilter.addEventListener('change', (e) => {
            this.currentGenreFilter = e.target.value;
            this.filterAndDisplayAnime();
        });
    }

    // Load anime data from JSON file
    async loadAnimeData() {
        try {
            const response = await fetch('anime_data.json');
            if (!response.ok) {
                throw new Error('Failed to load anime data');
            }
            this.animeData = await response.json();
            this.filteredData = [...this.animeData];
        } catch (error) {
            console.error('Error loading anime data:', error);
            this.showError('Failed to load anime data. Please make sure anime_data.json is in the same directory.');
        }
    }

    // Populate genre filter dropdown
    populateGenreFilter() {
        const genreFilter = document.getElementById('genreFilter');
        const allGenres = new Set();

        this.animeData.forEach(anime => {
            anime.genres.forEach(genre => {
                allGenres.add(genre.trim());
            });
        });

        const sortedGenres = Array.from(allGenres).sort();
        sortedGenres.forEach(genre => {
            const option = document.createElement('option');
            option.value = genre;
            option.textContent = genre;
            genreFilter.appendChild(option);
        });
    }

    // Filter and sort anime based on current criteria
    filterAndDisplayAnime() {
        let filtered = [...this.animeData];

        // Apply search filter
        if (this.currentSearch) {
            filtered = filtered.filter(anime => 
                anime.title.toLowerCase().includes(this.currentSearch) ||
                anime.genres.some(genre => genre.toLowerCase().includes(this.currentSearch))
            );
        }

        // Apply genre filter
        if (this.currentGenreFilter !== 'all') {
            filtered = filtered.filter(anime =>
                anime.genres.includes(this.currentGenreFilter)
            );
        }

        // Apply sorting
        switch (this.currentSort) {
            case 'title':
                filtered.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'year':
                filtered.sort((a, b) => b.year - a.year);
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            default:
                // Keep original order
                break;
        }

        this.filteredData = filtered;
        this.displayAnime(filtered);
        this.updateStats();
    }

    // Display anime cards
    displayAnime(animeList) {
        const animeGrid = document.getElementById('animeGrid');
        const noResults = document.getElementById('noResults');

        if (animeList.length === 0) {
            animeGrid.style.display = 'none';
            noResults.style.display = 'block';
            return;
        }

        animeGrid.style.display = 'grid';
        noResults.style.display = 'none';

        animeGrid.innerHTML = animeList.map(anime => this.createAnimeCard(anime)).join('');
    }

    // Create individual anime card HTML
    createAnimeCard(anime) {
        const stars = this.generateStars(anime.rating);
        const genres = anime.genres.map(genre => 
            `<span class="genre-tag">${genre}</span>`
        ).join('');

        return `
            <div class="anime-card" data-id="${anime.id}">
                <div class="anime-cover">${anime.title}</div>
                <div class="anime-info">
                    <h3 class="anime-title">${anime.title}</h3>
                    <div class="anime-year">${anime.year}</div>
                    <div class="anime-genres">${genres}</div>
                    <div class="anime-rating">
                        <div class="rating-stars">${stars}</div>
                        <div class="rating-number">${anime.rating}</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Generate star rating display
    generateStars(rating) {
        const fullStars = Math.floor(rating / 2);
        const halfStar = rating % 2 >= 1;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

        let stars = '';

        // Full stars
        for (let i = 0; i < fullStars; i++) {
            stars += '★';
        }

        // Half star
        if (halfStar) {
            stars += '☆';
        }

        // Empty stars
        for (let i = 0; i < emptyStars; i++) {
            stars += '☆';
        }

        return stars;
    }

    // Update statistics
    updateStats() {
        const totalAnime = document.getElementById('totalAnime');
        const averageRating = document.getElementById('averageRating');
        const topRatedCount = document.getElementById('topRatedCount');

        const currentData = this.filteredData;
        const total = currentData.length;

        if (total === 0) {
            totalAnime.textContent = '0';
            averageRating.textContent = '0.0';
            topRatedCount.textContent = '0';
            return;
        }

        const avgRating = currentData.reduce((sum, anime) => sum + anime.rating, 0) / total;
        const topRated = currentData.filter(anime => anime.rating >= 8.5).length;

        totalAnime.textContent = total;
        averageRating.textContent = avgRating.toFixed(1);
        topRatedCount.textContent = topRated;

        // Animate numbers
        this.animateNumber(totalAnime, 0, total, 1000);
        this.animateNumber(averageRating, 0, avgRating, 1000, 1);
        this.animateNumber(topRatedCount, 0, topRated, 1000);
    }

    // Animate number counting
    animateNumber(element, start, end, duration, decimals = 0) {
        const startTime = performance.now();
        const difference = end - start;

        const step = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const current = start + (difference * this.easeOut(progress));
            element.textContent = decimals > 0 ? current.toFixed(decimals) : Math.floor(current);

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    }

    // Easing function for animations
    easeOut(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // Hide loading screen
    hideLoading() {
        const loading = document.getElementById('loading');
        loading.style.display = 'none';
    }

    // Show error message
    showError(message) {
        const loading = document.getElementById('loading');
        loading.innerHTML = `
            <div style="color: #ff6b6b; font-size: 1.2rem; margin-bottom: 10px;">❌ Error</div>
            <p>${message}</p>
        `;
    }

    // Get unique genres
    getUniqueGenres() {
        const genres = new Set();
        this.animeData.forEach(anime => {
            anime.genres.forEach(genre => genres.add(genre.trim()));
        });
        return Array.from(genres).sort();
    }

    // Search functionality
    searchAnime(query) {
        const searchTerm = query.toLowerCase().trim();
        if (!searchTerm) return this.animeData;

        return this.animeData.filter(anime =>
            anime.title.toLowerCase().includes(searchTerm) ||
            anime.genres.some(genre => genre.toLowerCase().includes(searchTerm))
        );
    }

    // Sort functionality
    sortAnime(animeList, sortBy) {
        const sorted = [...animeList];

        switch (sortBy) {
            case 'title':
                return sorted.sort((a, b) => a.title.localeCompare(b.title));
            case 'year':
                return sorted.sort((a, b) => b.year - a.year);
            case 'rating':
                return sorted.sort((a, b) => b.rating - a.rating);
            default:
                return sorted;
        }
    }

    // Filter by genre
    filterByGenre(animeList, genre) {
        if (genre === 'all') return animeList;
        return animeList.filter(anime => anime.genres.includes(genre));
    }
}

// Utility functions
const Utils = {
    // Debounce function to limit API calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Format rating for display
    formatRating(rating) {
        return parseFloat(rating).toFixed(1);
    },

    // Get year from date string
    getYear(dateString) {
        return new Date(dateString).getFullYear();
    }
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AnimeTracker();
});

// Add some additional interactivity
document.addEventListener('DOMContentLoaded', () => {
    // Add click effects to cards
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.anime-card');
        if (card) {
            card.style.transform = 'scale(0.98)';
            setTimeout(() => {
                card.style.transform = '';
            }, 150);
        }
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Focus search on Ctrl+F or Cmd+F
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
    });
});