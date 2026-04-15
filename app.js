document.addEventListener('DOMContentLoaded', () => {
    // 1. SCROLL ANIMATIONS (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-up-scroll').forEach(el => observer.observe(el));

    // 2. CHART.JS - ELEVATION PROFILE
    const ctx = document.getElementById('elevationChart').getContext('2d');

    const distanceData = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11];

    const elevationData = [2094, 2250, 2440, 2597, 2773, 2914, 3001, 3114, 3240, 2995, 2790, 2758, 2625, 2569, 2387, 2234, 2233, 2210, 2186, 2173, 2163, 2150, 2145];

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(140, 112, 81, 0.2)');
    gradient.addColorStop(1, 'rgba(140, 112, 81, 0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: distanceData.map(d => `${d} km`),
            datasets: [{
                label: 'Elevation (m)',
                data: elevationData,
                borderColor: '#8C7051',
                backgroundColor: gradient,
                borderWidth: 2,
                pointBackgroundColor: '#1B2C24',
                pointBorderColor: '#fff',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            interaction: {
                intersect: false,
                mode: 'index',
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#111',
                    titleFont: { family: 'Inter', size: 13 },
                    bodyFont: { family: 'Inter', size: 14, weight: 'bold' },
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y + ' meters';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { font: { family: 'Inter' }, color: '#9CA3AF' }
                },
                y: {
                    grid: { color: '#F3F4F6', drawBorder: false },
                    ticks: {
                        font: { family: 'Inter' },
                        color: '#9CA3AF',
                        stepSize: 200
                    }
                }
            }
        }
    });

    // 3. LEAFLET.JS - INTERACTIVE MAP
    const map = L.map('map', {
        zoomControl: false
    }).setView([-21.5, -65.0], 11);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Cargar GeoJSON
    fetch('caminata.geojson')
        .then(response => {
            if (!response.ok) {
                throw new Error('No se pudo cargar el archivo GeoJSON');
            }
            return response.json();
        })
        .then(geojsonData => {
            const geojsonLayer = L.geoJSON(geojsonData, {
                style: {
                    color: '#8C7051',
                    weight: 4,
                    opacity: 0.8,
                    lineCap: 'round',
                    lineJoin: 'round'
                },
                pointToLayer: function(feature, latlng) {
                    return L.circleMarker(latlng, {
                        radius: 6,
                        color: '#1B2C24',
                        fillColor: '#fff',
                        fillOpacity: 1
                    });
                },
                onEachFeature: function(feature, layer) {
                    if (feature.properties && feature.properties.name) {
                        layer.bindPopup(feature.properties.name);
                    }
                }
            }).addTo(map);

            map.fitBounds(geojsonLayer.getBounds(), { padding: [50, 50] });

            // Si el GeoJSON es una línea, agregar marcadores de inicio y fin
            const coords = geojsonData.features?.[0]?.geometry?.coordinates;

            if (coords && geojsonData.features[0].geometry.type === 'LineString') {
                const start = coords[0];
                const end = coords[coords.length - 1];

                L.circleMarker([start[1], start[0]], {
                    radius: 6,
                    color: '#1B2C24',
                    fillColor: '#fff',
                    fillOpacity: 1
                }).addTo(map).bindPopup('Inicio');

                L.circleMarker([end[1], end[0]], {
                    radius: 6,
                    color: '#1B2C24',
                    fillColor: '#fff',
                    fillOpacity: 1
                }).addTo(map).bindPopup('Fin');
            }
        })
        .catch(error => {
            console.error('Error cargando GeoJSON:', error);
        });
});