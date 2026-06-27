// Annuity Analytics Dashboard JavaScript
// Advanced analytics for insurance annuity campaigns

document.addEventListener('DOMContentLoaded', function() {
    initializeAnalyticsAnimations();
    initializeFilters();
    initializeCharts();
    initializeEventStream();
    initializeRealTimeUpdates();
});

// Animation System
function initializeAnalyticsAnimations() {
    anime({
        targets: '.animate-fade-in',
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 800,
        delay: anime.stagger(100),
        easing: 'easeOutQuart'
    });

    // Card hover animations
    const cards = document.querySelectorAll('.card-hover');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            anime({
                targets: card,
                scale: [1, 1.02],
                duration: 300,
                easing: 'easeOutQuart'
            });
        });

        card.addEventListener('mouseleave', () => {
            anime({
                targets: card,
                scale: [1.02, 1],
                duration: 300,
                easing: 'easeOutQuart'
            });
        });
    });
}

// Filter System
function initializeFilters() {
    const campaignFilter = document.getElementById('campaignFilter');
    const ageFilter = document.getElementById('ageFilter');
    const dateFilter = document.getElementById('dateFilter');

    [campaignFilter, ageFilter, dateFilter].forEach(filter => {
        filter.addEventListener('change', function() {
            updateAnalytics();
            showNotification(`Filters updated: ${this.value}`, 'info');
        });
    });
}

// Chart Initialization
function initializeCharts() {
    initializeFunnelChart();
    initializeCampaignChart();
    initializeActivityChart();
    initializeAgeChart();
    initializeRevenueChart();
}

function initializeFunnelChart() {
    const chartDom = document.getElementById('funnelChart');
    const myChart = echarts.init(chartDom);

    const funnelData = [
        { value: 1247, name: 'Warm Leads' },
        { value: 1089, name: 'Contacted' },
        { value: 756, name: 'ANS Run' },
        { value: 523, name: 'Appointment Booked' },
        { value: 378, name: 'Application Submitted' },
        { value: 257, name: 'Policy Issued' }
    ];

    const option = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        series: [
            {
                name: 'Conversion Funnel',
                type: 'funnel',
                left: '10%',
                top: 60,
                bottom: 60,
                width: '80%',
                min: 0,
                max: 1500,
                minSize: '0%',
                maxSize: '100%',
                sort: 'descending',
                gap: 2,
                label: {
                    show: true,
                    position: 'inside'
                },
                labelLine: {
                    length: 10,
                    lineStyle: {
                        width: 1,
                        type: 'solid'
                    }
                },
                itemStyle: {
                    borderColor: '#fff',
                    borderWidth: 1
                },
                emphasis: {
                    label: {
                        fontSize: 20
                    }
                },
                data: funnelData.map((item, index) => ({
                    ...item,
                    itemStyle: {
                        color: [
                            '#3b82f6', '#10b981', '#8b5cf6', 
                            '#f59e0b', '#6366f1', '#059669'
                        ][index]
                    }
                }))
            }
        ]
    };

    myChart.setOption(option);

    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

function initializeCampaignChart() {
    const chartDom = document.getElementById('campaignChart');
    const myChart = echarts.init(chartDom);

    const campaignData = [
        { name: 'Seminar-DAL', value: 3.4, leads: 423, policies: 89 },
        { name: 'Partner-Referral', value: 4.1, leads: 312, policies: 78 },
        { name: 'Google-Ads', value: 1.6, leads: 356, policies: 45 },
        { name: 'Email-Campaign', value: 2.1, leads: 156, policies: 45 }
    ];

    const option = {
        tooltip: {
            trigger: 'item',
            formatter: function(params) {
                const data = campaignData[params.dataIndex];
                return `${data.name}<br/>ROI: ${data.value}x<br/>Leads: ${data.leads}<br/>Policies: ${data.policies}`;
            }
        },
        series: [
            {
                name: 'Campaign ROI',
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['50%', '50%'],
                data: campaignData.map((item, index) => ({
                    value: item.value,
                    name: item.name,
                    itemStyle: {
                        color: ['#10b981', '#059669', '#f59e0b', '#3b82f6'][index]
                    }
                })),
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };

    myChart.setOption(option);

    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

function initializeActivityChart() {
    const chartDom = document.getElementById('activityChart');
    const myChart = echarts.init(chartDom);

    const dates = ['Oct 9', 'Oct 10', 'Oct 11', 'Oct 12', 'Oct 13', 'Oct 14', 'Oct 15'];
    const ansRuns = [45, 52, 38, 67, 73, 89, 95];
    const appointments = [28, 35, 25, 48, 52, 61, 68];
    const policies = [12, 18, 15, 28, 31, 42, 45];

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                label: {
                    backgroundColor: '#6a7985'
                }
            }
        },
        legend: {
            data: ['ANS Runs', 'Appointments', 'Policies Issued']
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: dates
        },
        yAxis: {
            type: 'value'
        },
        series: [
            {
                name: 'ANS Runs',
                type: 'line',
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#8b5cf6'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
                            { offset: 1, color: 'rgba(139, 92, 246, 0.05)' }
                        ]
                    }
                },
                data: ansRuns
            },
            {
                name: 'Appointments',
                type: 'line',
                smooth: true,
                lineStyle: {
                    width: 2,
                    color: '#f59e0b'
                },
                data: appointments
            },
            {
                name: 'Policies Issued',
                type: 'line',
                smooth: true,
                lineStyle: {
                    width: 2,
                    color: '#059669'
                },
                data: policies
            }
        ]
    };

    myChart.setOption(option);

    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

function initializeAgeChart() {
    const chartDom = document.getElementById('ageChart');
    const myChart = echarts.init(chartDom);

    const ageData = [
        { name: '45-54', conversion: 45.2, premium: 78000 },
        { name: '55-64', conversion: 52.8, premium: 89000 },
        { name: '65-74', conversion: 68.5, premium: 102000 },
        { name: '75+', conversion: 61.3, premium: 125000 }
    ];

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            data: ['Conversion Rate (%)', 'Avg Premium ($K)']
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ageData.map(item => item.name)
        },
        yAxis: [
            {
                type: 'value',
                name: 'Conversion Rate (%)',
                position: 'left'
            },
            {
                type: 'value',
                name: 'Premium ($K)',
                position: 'right'
            }
        ],
        series: [
            {
                name: 'Conversion Rate (%)',
                type: 'bar',
                data: ageData.map(item => item.conversion),
                itemStyle: {
                    color: '#3b82f6'
                }
            },
            {
                name: 'Avg Premium ($K)',
                type: 'line',
                yAxisIndex: 1,
                data: ageData.map(item => item.premium / 1000),
                lineStyle: {
                    color: '#10b981',
                    width: 3
                },
                itemStyle: {
                    color: '#10b981'
                }
            }
        ]
    };

    myChart.setOption(option);

    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

function initializeRevenueChart() {
    const chartDom = document.getElementById('revenueChart');
    const myChart = echarts.init(chartDom);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const premium = [18.5, 22.1, 19.8, 25.3, 28.7, 31.2, 29.8, 33.1, 35.6, 38.9, 42.1, 24.7];
    const commission = [1.26, 1.50, 1.35, 1.72, 1.95, 2.12, 2.03, 2.25, 2.42, 2.65, 2.86, 1.68];

    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                label: {
                    backgroundColor: '#6a7985'
                }
            }
        },
        legend: {
            data: ['Total Premium ($M)', 'Commission ($M)']
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: months
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                formatter: '${value}M'
            }
        },
        series: [
            {
                name: 'Total Premium ($M)',
                type: 'line',
                smooth: true,
                lineStyle: {
                    width: 3,
                    color: '#10b981'
                },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
                            { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
                        ]
                    }
                },
                data: premium
            },
            {
                name: 'Commission ($M)',
                type: 'line',
                smooth: true,
                lineStyle: {
                    width: 2,
                    color: '#f59e0b'
                },
                data: commission
            }
        ]
    };

    myChart.setOption(option);

    window.addEventListener('resize', function() {
        myChart.resize();
    });
}

// Event Stream System
function initializeEventStream() {
    const eventStream = document.getElementById('eventStream');
    const events = generateSampleEvents();
    
    // Display initial events
    events.slice(-15).reverse().forEach(event => {
        addEventToStream(event);
    });
}

function generateSampleEvents() {
    const eventTypes = ['Policy_Issued', 'Appointment_Booked', 'ANS_Run', 'Lead_Contacted'];
    const campaigns = ['Seminar-DAL', 'Google-Ads', 'Partner-Referral', 'Email-Campaign'];
    const events = [];
    
    for (let i = 1; i <= 100; i++) {
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const campaign = campaigns[Math.floor(Math.random() * campaigns.length)];
        const timestamp = new Date(Date.now() - Math.random() * 86400000); // Within last 24 hours
        
        events.push({
            eventId: i,
            userId: `user_${Math.floor(Math.random() * 1500)}`,
            eventName: eventType,
            timestamp: timestamp,
            campaign: campaign
        });
    }
    
    return events.sort((a, b) => b.timestamp - a.timestamp);
}

function addEventToStream(event) {
    const eventStream = document.getElementById('eventStream');
    const eventElement = document.createElement('div');
    eventElement.className = 'flex items-center justify-between p-3 border rounded hover:bg-gray-50';
    
    const colorClass = getEventColor(event.eventName);
    
    eventElement.innerHTML = `
        <div class="flex items-center gap-3">
            <div class="w-2 h-2 rounded-full ${colorClass}"></div>
            <div>
                <span class="font-medium">${event.eventName}</span>
                <span class="text-sm text-gray-600 ml-2">${event.userId}</span>
            </div>
        </div>
        <div class="text-right">
            <div class="text-sm text-gray-600">${event.campaign}</div>
            <div class="text-xs text-gray-400">${event.timestamp.toLocaleTimeString()}</div>
        </div>
    `;
    
    eventStream.insertBefore(eventElement, eventStream.firstChild);
    
    // Keep only last 20 events visible
    while (eventStream.children.length > 20) {
        eventStream.removeChild(eventStream.lastChild);
    }
}

function getEventColor(eventName) {
    switch(eventName) {
        case 'Policy_Issued': return 'bg-green-500';
        case 'Appointment_Booked': return 'bg-blue-500';
        case 'ANS_Run': return 'bg-purple-500';
        case 'Lead_Contacted': return 'bg-gray-400';
        default: return 'bg-gray-400';
    }
}

// Real-time Updates
function initializeRealTimeUpdates() {
    // Simulate real-time data updates
    setInterval(() => {
        updateMetrics();
        addRandomEvent();
    }, 5000); // Update every 5 seconds
}

function updateMetrics() {
    const metrics = {
        total: Math.floor(Math.random() * 50) + 1200,
        contacted: Math.floor(Math.random() * 30) + 1070,
        ansRuns: Math.floor(Math.random() * 20) + 740,
        appointments: Math.floor(Math.random() * 15) + 515,
        applications: Math.floor(Math.random() * 10) + 370,
        policies: Math.floor(Math.random() * 8) + 250
    };
    
    // Update KPI cards with animation
    Object.keys(metrics).forEach(key => {
        const element = document.getElementById(key + 'Leads');
        if (element) {
            anime({
                targets: element,
                innerHTML: [element.innerHTML, metrics[key].toLocaleString()],
                duration: 1000,
                easing: 'easeOutQuart'
            });
        }
    });
}

function addRandomEvent() {
    const eventTypes = ['Policy_Issued', 'Appointment_Booked', 'ANS_Run', 'Lead_Contacted'];
    const campaigns = ['Seminar-DAL', 'Google-Ads', 'Partner-Referral', 'Email-Campaign'];
    
    const newEvent = {
        eventId: Math.floor(Math.random() * 10000),
        userId: `user_${Math.floor(Math.random() * 1500)}`,
        eventName: eventTypes[Math.floor(Math.random() * eventTypes.length)],
        timestamp: new Date(),
        campaign: campaigns[Math.floor(Math.random() * campaigns.length)]
    };
    
    addEventToStream(newEvent);
}

// Update Analytics Function
function updateAnalytics() {
    const campaign = document.getElementById('campaignFilter').value;
    const age = document.getElementById('ageFilter').value;
    const dateRange = document.getElementById('dateFilter').value;
    
    // Simulate API call and data filtering
    showNotification('Updating analytics with new filters...', 'info');
    
    setTimeout(() => {
        // Update all charts with filtered data
        initializeCharts();
        showNotification('Analytics updated successfully!', 'success');
    }, 1000);
}

// Utility Functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300 transform translate-x-full`;
    
    const colors = {
        success: 'bg-green-500 text-white',
        info: 'bg-blue-500 text-white',
        warning: 'bg-yellow-500 text-black',
        error: 'bg-red-500 text-white'
    };
    
    notification.className += ` ${colors[type]}`;
    notification.innerHTML = `
        <div class="flex items-center">
            <span class="flex-1">${message}</span>
            <button class="ml-2 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Export functions for global access
window.AnnuityAnalytics = {
    updateAnalytics,
    showNotification
};