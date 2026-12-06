(function() {
    'use strict';

    // ─── HAMBURGER ───
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('nav');

    if (hamburger && nav) {
        hamburger.addEventListener('click', function() {
            const open = nav.classList.toggle('open');
            hamburger.classList.toggle('open');
            hamburger.setAttribute('aria-expanded', open);
        });

        // Close nav on link click (mobile)
        document.querySelectorAll('[data-nav]').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                hamburger.classList.remove('open');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // ─── SCROLL REVEAL ───
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ─── GITHUB STATS (live) ───
    const statsToggle = document.getElementById('stats-toggle');
    const statsWrap = document.getElementById('stats-table-wrap');
    const statsLabel = document.getElementById('stats-expand-label');

    if (statsToggle && statsWrap) {
        statsToggle.addEventListener('click', function() {
            const open = statsWrap.hidden;
            statsWrap.hidden = !open;
            statsToggle.setAttribute('aria-expanded', String(open));
            if (statsLabel) {
                statsLabel.textContent = open ? 'Hide repositories ▴' : 'View repositories ▾';
            }
        });
    }

    const statsTbody = document.getElementById('stats-tbody');
    if (statsTbody) {
        fetch('https://api.github.com/users/Battingchart300/repos?per_page=100')
            .then(function(r) { if (!r.ok) throw new Error('GitHub API ' + r.status); return r.json(); })
            .then(function(repos) {
                repos.sort(function(a, b) {
                    return (b.stargazers_count - a.stargazers_count) ||
                        (new Date(b.updated_at) - new Date(a.updated_at));
                });
                const totalStars = repos.reduce(function(s, r) { return s + r.stargazers_count; }, 0);
                const totalForks = repos.reduce(function(s, r) { return s + r.forks_count; }, 0);
                const setNum = function(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; };
                setNum('stat-repos', repos.length);
                setNum('stat-stars', totalStars);
                setNum('stat-forks', totalForks);
                statsTbody.innerHTML = repos.map(function(r) {
                    const lang = r.language || '—';
                    const updated = (r.updated_at || '').slice(0, 10);
                    return '<tr><td><a href="' + r.html_url + '" target="_blank" rel="noopener noreferrer">' + r.name + '</a></td><td>' + r.stargazers_count + '</td><td>' + r.forks_count + '</td><td>' + lang + '</td><td>' + updated + '</td></tr>';
                }).join('');
                return fetch('https://api.github.com/users/Battingchart300');
            })
            .then(function(r) { if (!r.ok) throw new Error('GitHub API ' + r.status); return r.json(); })
            .then(function(user) {
                const el = document.getElementById('stat-followers');
                if (el) el.textContent = user.followers;
            })
            .catch(function() { /* keep baked-in fallback numbers */ });
    }

    // ─── CONVERTOR-APP DOWNLOADS (live) ───
    // Total .exe downloads across all releases; baked-in number (7) stays on failure.
    const dlEl = document.getElementById('convertor-downloads');
    const dlStat = document.getElementById('stat-downloads');
    if (dlEl || dlStat) {
        fetch('https://api.github.com/repos/Battingchart300/CONVERTOR-APP/releases?per_page=100')
            .then(function(r) { if (!r.ok) throw new Error('GitHub API ' + r.status); return r.json(); })
            .then(function(releases) {
                const total = releases.reduce(function(sum, rel) {
                    return sum + (rel.assets || []).reduce(function(s, a) {
                        return s + ((a.name || '').toLowerCase().endsWith('.exe') ? (a.download_count || 0) : 0);
                    }, 0);
                }, 0);
                if (dlEl) dlEl.textContent = total;
                if (dlStat) dlStat.textContent = total;
            })
            .catch(function() { /* keep baked-in fallback number */ });
    }

    // ─── HUGGING FACE STATS (live) ───
    const setHfNum = function(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; };
    fetch('https://huggingface.co/api/spaces?author=Battingchart300')
        .then(function(r) { if (!r.ok) throw new Error('HF API ' + r.status); return r.json(); })
        .then(function(spaces) {
            setHfNum('stat-spaces', spaces.length);
            // ─── LIVE STATUS DOTS (#10) ───
            const statusById = {};
            spaces.forEach(function(s) {
                const name = (s.id || '').split('/').pop();
                statusById[name] = (s.runtime && s.runtime.stage) || '';
            });
            document.querySelectorAll('.status-dot').forEach(function(dot) {
                const stage = statusById[dot.getAttribute('data-space')];
                if (stage === 'RUNNING') dot.classList.add('on');
                else if (stage) dot.classList.add('off');
            });
        })
        .catch(function() { /* keep baked-in fallback number, dots stay grey = unknown */ });
    fetch('https://huggingface.co/api/datasets?author=Battingchart300')
        .then(function(r) { if (!r.ok) throw new Error('HF API ' + r.status); return r.json(); })
        .then(function(datasets) { setHfNum('stat-datasets', datasets.length); })
        .catch(function() { /* keep baked-in fallback number */ });

    // ─── PROJECT FILTER (#4) ───
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.projects-page-grid .project-card');
    if (filterBtns.length && projectCards.length) {
        filterBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                filterBtns.forEach(function(b) { b.classList.remove('active'); });
                btn.classList.add('active');
                const f = btn.getAttribute('data-filter');
                projectCards.forEach(function(card) {
                    card.style.display = (f === 'all' || card.getAttribute('data-type') === f) ? '' : 'none';
                });
            });
        });
    }

    // ─── PROJECT ARCHIVE SEARCH (#8) ───
    const archiveSearch = document.getElementById('archive-search');
    const archiveEmpty = document.getElementById('archive-empty');
    if (archiveSearch) {
        archiveSearch.addEventListener('input', function() {
            const q = archiveSearch.value.trim().toLowerCase();
            let anyVisible = false;
            document.querySelectorAll('.tree-folder').forEach(function(folder) {
                let folderHasMatch = false;
                folder.querySelectorAll('.tree-item').forEach(function(item) {
                    const match = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
                    item.style.display = match ? '' : 'none';
                    if (match) folderHasMatch = true;
                });
                folder.style.display = folderHasMatch ? '' : 'none';
                if (q) folder.open = folderHasMatch;
                if (folderHasMatch) anyVisible = true;
            });
            if (archiveEmpty) archiveEmpty.hidden = anyVisible;
        });
    }

})();