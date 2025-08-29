import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

// Helper component for Icons
const Icon = ({ path, className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d={path} />
    </svg>
);

// Custom hook for scroll animations
const useOnScreen = (ref) => {
    const [isIntersecting, setIntersecting] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setIntersecting(entry.isIntersecting),
            { threshold: 0.3, rootMargin: "0px 0px -50px 0px" }
        );
        const currentRef = ref.current;
        if (currentRef) {
            observer.observe(currentRef);
        }
        return () => {
            if(currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [ref]);

    return isIntersecting;
};

// Animated Counter Component
const AnimatedCounter = ({ targetValue }) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const isVisible = useOnScreen(ref);

    useEffect(() => {
        if (isVisible) {
            let start = 0;
            const end = parseInt(targetValue, 10);
            if (start === end || isNaN(end)) return;

            const duration = 2000;
            const incrementTime = Math.abs(Math.floor(duration / end)) || 1;
            
            const timer = setInterval(() => {
                start += 1;
                if (start >= end) {
                    setCount(end);
                    clearInterval(timer);
                } else {
                    setCount(start);
                }
            }, incrementTime);

            return () => clearInterval(timer);
        }
    }, [isVisible, targetValue]);

    return <p ref={ref} className="text-4xl font-bold text-white">{count.toLocaleString()}</p>;
};

// Wrapper for animated sections
const AnimatedSection = ({ children, id, title }) => {
    const ref = useRef();
    const isVisible = useOnScreen(ref);
    return (
        <section ref={ref} id={id} className={`py-16 md:py-24 transition-all duration-1000 ease-in ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h2 className={`transition-all duration-700 ease-out ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} text-3xl md:text-4xl font-bold text-center mb-12 text-emerald-400 tracking-wide`}>{title}</h2>
            <div className={`transition-all duration-700 ease-out delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                {children}
            </div>
        </section>
    );
};

// Card component for reuse
const Card = ({ children, className }) => (
    <div className={`bg-slate-800/50 border border-slate-700 rounded-lg backdrop-blur-sm transition-all duration-300 hover:border-emerald-400/50 hover:shadow-xl hover:shadow-emerald-900/20 ${className}`}>
        {children}
    </div>
);

// Chart Component with scroll-triggered animation
const ChartComponent = ({ chartConfig }) => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const chartInstance = useRef(null);
    const isVisible = useOnScreen(containerRef);

    useEffect(() => {
        if (isVisible && !chartInstance.current && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            chartInstance.current = new Chart(ctx, chartConfig);
        }
        
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
                chartInstance.current = null;
            }
        };
    }, [isVisible, chartConfig]);

    return (
        <div ref={containerRef} className="chart-container bg-slate-900/30 p-4 rounded-lg border border-slate-700">
            <canvas ref={canvasRef}></canvas>
        </div>
    );
};

// SQL Injection Simulator Component
const SQLInjectionSimulator = () => {
    const [input, setInput] = useState("");
    const [mode, setMode] = useState("vulnerable"); // vulnerable | safe
    const [result, setResult] = useState("");

    const dataset = [
        { id: 1, username: "admin", role: "administrator" },
        { id: 2, username: "alice", role: "user" },
        { id: 3, username: "bob", role: "user" },
    ];

    const handleTest = () => {
        if (mode === "vulnerable") {
            if (input.toLowerCase().includes("' or '1'='1")) {
                setResult({ success: true, message: "✅ Injection successful! All user records returned:", data: dataset });
            } else {
                const match = dataset.find((u) => u.username === input);
                setResult(match ? { success: true, message: "User found:", data: [match] } : { success: false, message: "❌ No results found for this username." });
            }
        } else { // Safe mode
            if (input.toLowerCase().includes("' or '1'='1")) {
                 setResult({ success: false, message: "❌ Injection failed. The input was treated as a literal string." });
                 return;
            }
            const match = dataset.find((u) => u.username === input);
            setResult(match ? { success: true, message: "User found:", data: [match] } : { success: false, message: "❌ No results found for this username." });
        }
    };

    return (
        <Card className="p-6 md:p-8">
            <h3 className="text-2xl font-bold mb-2 text-white">SQL Injection Simulator</h3>
            <p className="text-slate-400 mb-6">This is a safe, client-side demonstration. No actual database is queried. It shows how un-sanitized inputs can be exploited versus how parameterized queries prevent it.</p>
            
            <div className="mb-6">
                <h4 className="text-lg font-semibold mb-2 text-slate-300">Mock Database Contents</h4>
                <pre className="bg-slate-900 p-3 rounded-md text-sm text-slate-400 font-mono overflow-x-auto"><code>{JSON.stringify(dataset, null, 2)}</code></pre>
            </div>

            <div className="mb-4">
                <label htmlFor="sql-input" className="block text-sm font-medium text-slate-300 mb-2">Enter username to query:</label>
                <input
                    id="sql-input"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 p-2 rounded-md text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                    placeholder="e.g., admin OR try: ' or '1'='1"
                />
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                <button onClick={() => setMode("vulnerable")} className={`px-4 py-2 rounded-md text-sm font-semibold transition ${mode === 'vulnerable' ? 'bg-red-500 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>Vulnerable Mode</button>
                <button onClick={() => setMode("safe")} className={`px-4 py-2 rounded-md text-sm font-semibold transition ${mode === 'safe' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>Safe Mode (Parameterized)</button>
            </div>

            <div className="mb-4">
                <p className="text-sm text-slate-400 mb-1">Simulated Query:</p>
                <code className="block bg-slate-900 p-3 rounded-md text-sm text-emerald-300 font-mono break-words">
                    {mode === "vulnerable" ? `SELECT * FROM users WHERE username = '${input}'` : `SELECT * FROM users WHERE username = ?; (parameter: "${input}")`}
                </code>
            </div>

            <button onClick={handleTest} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-md transition w-full sm:w-auto">Run Simulated Query</button>

            {result && (
                <div className={`mt-4 p-4 rounded-md text-sm border ${result.success ? 'bg-emerald-900/50 border-emerald-700 text-emerald-200' : 'bg-red-900/50 border-red-700 text-red-200'}`}>
                    <p className="font-semibold mb-2">{result.message}</p>
                    {result.data && <pre className="bg-slate-900 p-2 rounded-md overflow-x-auto"><code>{JSON.stringify(result.data, null, 2)}</code></pre>}
                </div>
            )}
        </Card>
    );
};

// SQL Learning Module Component
const SQLLearningModule = () => {
    const [activeTab, setActiveTab] = useState('simulator');
    const [quizAnswers, setQuizAnswers] = useState({});

    const lessonsData = [
        { "id": 1, "title": "What is SQL Injection?", "content": "SQL Injection occurs when untrusted input is inserted directly into a query. This allows attackers to manipulate queries and access unauthorized data." },
        { "id": 2, "title": "How to Prevent SQL Injection", "content": "Always use parameterized queries, input validation, and ORM frameworks. Never concatenate user input directly into SQL statements." }
    ];
    const quizzesData = [
        { "id": 1, "question": "Which query is safe?", "options": ["SELECT * FROM users WHERE username = 'input'", "SELECT * FROM users WHERE username = ?"], "answer": "SELECT * FROM users WHERE username = ?" }
    ];
    const bestPracticesData = [
        { "id": 1, "title": "Use Parameterized Queries", "description": "Never concatenate user input directly; always use prepared statements." },
        { "id": 2, "title": "Validate User Input", "description": "Check input length, type, and format before querying the database." },
        { "id": 3, "title": "Limit Database Privileges", "description": "Only give the application the minimum permissions needed for its queries." }
    ];
    const codeExamplesData = [
        { "id": 1, "language": "Python/Flask", "description": "Safe query example", "code": "cur.execute('SELECT * FROM users WHERE username = ?', (username,))" },
        { "id": 2, "language": "Node/Postgres", "description": "Safe query example", "code": "client.query('SELECT * FROM users WHERE username = $1', [username])" },
        { "id": 3, "language": "Java/Spring", "description": "Safe query example", "code": "jdbcTemplate.query('SELECT * FROM users WHERE username = ?', new Object[]{username}, new UserMapper())" }
    ];

    const handleQuizChange = (quizId, option) => {
        setQuizAnswers(prev => ({ ...prev, [quizId]: option }));
    };

    const calculateQuizScore = () => quizzesData.reduce((score, q) => score + (quizAnswers[q.id] === q.answer ? 1 : 0), 0);

    const tabs = [
        { id: 'simulator', label: 'Simulator' },
        { id: 'lessons', label: 'Lessons' },
        { id: 'quizzes', label: 'Quizzes' },
        { id: 'bestPractices', label: 'OWASP Best Practices' },
        { id: 'examples', label: 'Code Examples' }
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'simulator':
                return <SQLInjectionSimulator />;
            case 'lessons':
                return (
                    <div className="space-y-4">
                        {lessonsData.map(lesson => (
                            <Card key={lesson.id} className="p-6">
                                <h3 className="text-xl font-bold text-white mb-2">{lesson.title}</h3>
                                <p className="text-slate-300">{lesson.content}</p>
                            </Card>
                        ))}
                    </div>
                );
            case 'quizzes':
                return (
                    <div className="space-y-6">
                        {quizzesData.map(quiz => (
                            <Card key={quiz.id} className="p-6">
                                <h4 className="text-lg font-semibold text-emerald-400 mb-4">{quiz.question}</h4>
                                <div className="space-y-2">
                                    {quiz.options.map(opt => (
                                        <label key={opt} className="flex items-center gap-3 cursor-pointer p-2 rounded-md hover:bg-slate-700/50">
                                            <input type="radio" name={`quiz-${quiz.id}`} value={opt} checked={quizAnswers[quiz.id] === opt} onChange={() => handleQuizChange(quiz.id, opt)} className="form-radio bg-slate-700 border-slate-500 text-emerald-500 focus:ring-emerald-500"/>
                                            <span className="text-slate-300">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            </Card>
                        ))}
                        {Object.keys(quizAnswers).length === quizzesData.length && (
                            <div className="mt-4 text-center">
                                <p className="text-lg font-semibold text-emerald-400">Your Score: {calculateQuizScore()} / {quizzesData.length}</p>
                            </div>
                        )}
                    </div>
                );
            case 'bestPractices':
                return (
                    <div className="space-y-4">
                        {bestPracticesData.map(bp => (
                            <Card key={bp.id} className="p-6">
                                <h4 className="font-semibold text-white text-lg">{bp.title}</h4>
                                <p className="text-slate-300 mt-1">{bp.description}</p>
                            </Card>
                        ))}
                    </div>
                );
            case 'examples':
                return (
                    <div className="space-y-4">
                        {codeExamplesData.map(ex => (
                            <Card key={ex.id} className="p-6">
                                <h4 className="font-semibold text-white mb-2">{ex.language}: {ex.description}</h4>
                                <pre className="bg-slate-900 p-3 rounded-md overflow-x-auto text-sm text-emerald-300 font-mono"><code>{ex.code}</code></pre>
                            </Card>
                        ))}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div>
            <div className="flex gap-2 mb-6 flex-wrap border-b border-slate-700">
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 font-semibold rounded-t-md text-sm transition-colors duration-300 ${activeTab === tab.id ? 'bg-emerald-500 text-white border-b-2 border-emerald-500' : 'bg-transparent text-slate-400 hover:bg-slate-700'}`}>
                        {tab.label}
                    </button>
                ))}
            </div>
            <div>{renderContent()}</div>
        </div>
    );
}


// Main App Component
export default function App() {
    const animationConfig = {
        duration: 1200,
        easing: 'easeInOutQuart',
        delay: 200
    };

    const chartConfigs = {
        fintech: {
            type: 'doughnut',
            data: {
                labels: ['CSRF', 'Missing Headers', 'Outdated Libraries', 'Cookie Issues', 'HSTS Misconfig'],
                datasets: [{
                    data: [1, 1, 1, 1, 1],
                    backgroundColor: ['#34d399', '#6ee7b7', '#a7f3d0', '#10b981', '#059669'],
                    borderColor: '#1e293b', borderWidth: 3,
                }]
            },
            options: {
                animation: animationConfig,
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } }, tooltip: { titleColor: '#ffffff', bodyColor: '#cbd5e1', backgroundColor: '#0f172a' } }
            }
        },
        globalTech: {
            type: 'bar',
            data: {
                labels: ['Web Application', 'API'],
                datasets: [
                    { label: 'High Severity', data: [3, 2], backgroundColor: '#34d399', borderWidth: 1 },
                    { label: 'Medium Severity', data: [5, 2], backgroundColor: '#10b981', borderWidth: 1 }
                ]
            },
            options: {
                animation: animationConfig,
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } }, tooltip: { mode: 'index', intersect: false, titleColor: '#ffffff', bodyColor: '#cbd5e1', backgroundColor: '#0f172a' } },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#94a3b8', stepSize: 1 }, grid: { color: '#334155' } },
                    x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }
                }
            }
        },
        redTeaming: {
            type: 'bar',
            data: {
                labels: ['Campaign #1', 'Campaign #3', 'Campaign #4'],
                datasets: [
                    { label: 'Clicks', data: [23, 12, 1], backgroundColor: '#34d399' },
                    { label: 'Submissions/Compromises', data: [18, 0, 1], backgroundColor: '#10b981' }
                ]
            },
            options: {
                animation: animationConfig,
                indexAxis: 'y', responsive: true, maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } }, tooltip: { mode: 'index', intersect: false, titleColor: '#ffffff', bodyColor: '#cbd5e1', backgroundColor: '#0f172a' } },
                scales: {
                    y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
                    x: { beginAtZero: true, ticks: { color: '#94a3b8', stepSize: 5 }, grid: { color: '#334155' } }
                }
            }
        },
        ddos: {
            type: 'line',
            data: {
                labels: ['0s', '5s', '10s', '15s', '20s', '25s', '30s', '35s', '40s', '45s', '50s'],
                datasets: [{
                    label: 'Server Latency (ms)',
                    data: [6500, 11000, 16000, 21000, 28000, 31000, 36000, 22000, 21000, 48000, 25000],
                    borderColor: '#34d399',
                    backgroundColor: 'rgba(52, 211, 153, 0.2)',
                    fill: true,
                    tension: 0.4,
                }]
            },
            options: {
                animation: animationConfig,
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } }, tooltip: { mode: 'index', intersect: false, titleColor: '#ffffff', bodyColor: '#cbd5e1', backgroundColor: '#0f172a' } },
                scales: {
                    y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
                    x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }
                }
            }
        },
        dbir: {
            type: 'bar',
            data: {
                labels: ['Social Engineering', 'Web App Attacks', 'System Intrusion', 'Misc. Errors'],
                datasets: [{
                    label: '% of Breaches',
                    data: [36, 28, 20, 17],
                    backgroundColor: ['#34d399', '#10b981', '#059669', '#047857'],
                }]
            },
            options: {
                animation: animationConfig,
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#94a3b8', callback: (v) => v + '%' }, grid: { color: '#334155' } },
                    x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }
                }
            }
        }
    };

    const expertiseData = [
        { title: "Penetration Testing", description: "Web Application, API, Infrastructure, Red Teaming, Social Engineering." },
        { title: "Vulnerability Assessment", description: "Automated & Manual Scanning, Risk Prioritization, and Remediation guidance." },
        { title: "Security Operations", description: "SIEM (QRadar, FortiSIEM, Wazuh), XDR/EDR, Incident Management." },
        { title: "Security Tools", description: "Proficient with Burp Suite, Metasploit, Acunetix, Nmap, Cobalt Strike, and custom scripts." },
        { title: "Frameworks & Standards", description: "Deep understanding of OWASP Top 10, MITRE ATT&CK, Unified Kill Chain, and CVSS scoring." },
        { title: "Digital Forensics", description: "Skilled in evidence collection, analysis, and reporting for incident response." },
    ];

    const certifications = ["Ethical Hacking Essentials", "Digital Forensics Essentials", "Network Defense Essentials", "Cisco IT Essentials", "Cybereason (CCTH, CCTA)"];

    return (
        <div className="bg-slate-900 text-slate-300 font-sans antialiased">
            <style>{`.chart-container { position: relative; width: 100%; max-width: 500px; margin: auto; height: 300px; max-height: 350px; } @media (min-width: 768px) { .chart-container { height: 350px; } }`}</style>
            
            <header className="bg-slate-900/70 backdrop-blur-md sticky top-0 z-50 border-b border-slate-800">
                <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="text-2xl font-bold text-white tracking-wider">Ravindu Mahel Rathnayaka</div>
                    <div className="hidden md:flex space-x-8">
                        {['Expertise', 'Case Studies', 'Interactive Demos', 'Insights', 'Achievements', 'Projects'].map(item => (
                            <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, '-')}`} className="text-slate-400 hover:text-emerald-400 transition-colors duration-300">{item}</a>
                        ))}
                    </div>
                </nav>
            </header>

            <main className="container mx-auto px-6">
                <section id="hero" className="text-center py-24 md:py-32">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">Cyber Security Engineer & <br /> Penetration Tester</h1>
                    <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto">
                        A results-oriented Cyber Security Professional with extensive hands-on experience in penetration testing, vulnerability assessments, and threat detection.
                    </p>
                </section>

                <AnimatedSection id="expertise" title="Areas of Expertise">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {expertiseData.map(item => (
                            <Card key={item.title} className="p-6">
                                <h3 className="text-xl font-semibold mb-2 text-white">{item.title}</h3>
                                <p className="text-slate-400">{item.description}</p>
                            </Card>
                        ))}
                    </div>
                </AnimatedSection>

                <div id="case-studies">
                    <AnimatedSection title="Case Study: FinTech VA">
                        <Card className="p-6 md:p-8">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <h3 className="text-2xl font-bold mb-4 text-white">Web Application Vulnerability Assessment</h3>
                                    <p className="text-slate-400 mb-4">Conducted a thorough vulnerability assessment to identify and remediate security flaws in a mission-critical financial application.</p>
                                    <h4 className="font-semibold text-lg mb-2 text-emerald-400">Key Findings:</h4>
                                    <ul className="list-disc list-inside text-slate-400 space-y-1 pl-2">
                                        <li>Identified multiple endpoints vulnerable to Cross-Site Request Forgery (CSRF).</li>
                                        <li>Discovered missing critical security headers, increasing exposure to clickjacking.</li>
                                        <li>Found outdated jQuery libraries with publicly known vulnerabilities.</li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-lg mb-4 text-center text-white">Vulnerability Severity Breakdown</h4>
                                    <ChartComponent chartConfig={chartConfigs.fintech} />
                                </div>
                            </div>
                        </Card>
                    </AnimatedSection>
                    <AnimatedSection title="Case Study: Global Tech PenTest">
                        <Card className="p-6 md:p-8">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <h3 className="text-2xl font-bold mb-4 text-white">Comprehensive Penetration Test</h3>
                                    <p className="text-slate-400 mb-4">Performed an in-depth penetration test of a web application and its associated APIs for a global leader in eye-tracking technology.</p>
                                    <h4 className="font-semibold text-lg mb-2 text-emerald-400">Key Findings:</h4>
                                    <ul className="list-disc list-inside text-slate-400 space-y-1 pl-2">
                                        <li>Exploited a Prototype Pollution vulnerability in a third-party library (Lodash).</li>
                                        <li>Identified a critical Command Injection flaw in the templating engine.</li>
                                        <li>Discovered persistent authentication cookies without expiration.</li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-lg mb-4 text-center text-white">Vulnerabilities by Area</h4>
                                    <ChartComponent chartConfig={chartConfigs.globalTech} />
                                </div>
                            </div>
                        </Card>
                    </AnimatedSection>
                     <AnimatedSection title="Case Study: Red Teaming">
                        <Card className="p-6 md:p-8">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <h3 className="text-2xl font-bold mb-4 text-white">Social Engineering & Initial Access</h3>
                                    <p className="text-slate-400 mb-4">Executed Phase 1 of a red team engagement simulating adversary TTPs to test the human firewall and technical controls.</p>
                                    <h4 className="font-semibold text-lg mb-2 text-emerald-400">Key Findings:</h4>
                                    <ul className="list-disc list-inside text-slate-400 space-y-1 pl-2">
                                         <li>Successfully bypassed MFA using Adversary-in-the-Middle (AitM) techniques.</li>
                                         <li>Compromised a user account and discovered insecure password management practices.</li>
                                         <li>Identified exposed network services that increased the external attack surface.</li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-lg mb-4 text-center text-white">Phishing Campaign Results</h4>
                                    <ChartComponent chartConfig={chartConfigs.redTeaming} />
                                </div>
                            </div>
                        </Card>
                    </AnimatedSection>
                    <AnimatedSection title="Case Study: DDoS Simulation">
                        <Card className="p-6 md:p-8">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <h3 className="text-2xl font-bold mb-4 text-white">DDoS Attack Simulation & Performance Analysis</h3>
                                    <p className="text-slate-400 mb-4">Conducted a DDoS attack simulation to evaluate server resilience, latency, and response reliability under high-volume traffic conditions.</p>
                                    <h4 className="font-semibold text-lg mb-2 text-emerald-400">Key Findings:</h4>
                                    <ul className="list-disc list-inside text-slate-400 space-y-1 pl-2">
                                        <li>Server showed instability with a 32.22% request failure rate.</li>
                                        <li>Significant latency spikes observed, indicating performance bottlenecks.</li>
                                        <li>Confirmed the necessity for rate limiting and resource management controls.</li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-lg mb-4 text-center text-white">DDoS Attack Performance Over Time</h4>
                                    <ChartComponent chartConfig={chartConfigs.ddos} />
                                </div>
                            </div>
                        </Card>
                    </AnimatedSection>
                </div>

                <AnimatedSection id="interactive-demos" title="Interactive Security Demos">
                    <SQLLearningModule />
                </AnimatedSection>

                <AnimatedSection id="insights" title="Industry Insights">
                    <Card className="p-8 flex flex-col md:flex-row items-center gap-8">
                        <div className="md:w-1/2">
                            <h3 className="text-2xl font-bold mb-4 text-white">Contextualizing the Threat</h3>
                            <p className="text-slate-400">Understanding the broader threat landscape is crucial. Based on the Verizon 2021 DBIR, most breaches are driven by a few key patterns. My expertise directly addresses these top threats, focusing on mitigating social engineering, securing web applications, and preventing system intrusions.</p>
                        </div>
                        <div className="md:w-1/2 w-full">
                            <h4 className="font-semibold text-lg mb-4 text-center text-white">Top Breach Patterns (Verizon DBIR 2021)</h4>
                            <ChartComponent chartConfig={chartConfigs.dbir} />
                        </div>
                    </Card>
                </AnimatedSection>
                
                <AnimatedSection id="achievements" title="Achievements">
                    <Card className="p-8 text-center">
                        <h3 className="text-2xl font-bold mb-2 text-white">Hack The Box</h3>
                        <p className="text-emerald-400 font-semibold text-lg mb-6">#1 Player in Sri Lanka User Rankings</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-700">
                            <div className="text-center pt-4 sm:pt-0 flex flex-col items-center">
                                <AnimatedCounter targetValue="1" />
                                <p className="text-slate-500">Rank in Sri Lanka</p>
                            </div>
                            <div className="text-center pt-4 sm:pt-0 flex flex-col items-center">
                                <AnimatedCounter targetValue="172" />
                                <p className="text-slate-500">Global Ranking</p>
                            </div>
                            <div className="text-center pt-4 sm:pt-0 flex flex-col items-center">
                                <AnimatedCounter targetValue="366" />
                                <p className="text-slate-500">Team Ranking</p>
                            </div>
                        </div>
                    </Card>
                </AnimatedSection>

                <AnimatedSection id="ctf-write-ups" title="CTF Write-ups">
                    <Card className="p-8">
                        <h3 className="text-2xl font-bold mb-2 text-white">HTB Machine: Haze</h3>
                        <p className="text-slate-400 mb-4">A complex Windows machine requiring a multi-step exploitation chain, from initial access via a web vulnerability to full system compromise through Active Directory abuse.</p>
                        <ol className="relative border-l border-slate-700 ml-4">                  
                            <li className="mb-6 ml-6">            
                                <span className="absolute flex items-center justify-center w-6 h-6 bg-slate-700 rounded-full -left-3 ring-8 ring-slate-900">1</span>
                                <h4 className="font-semibold text-emerald-400">Initial Access</h4>
                                <p className="text-sm text-slate-500">CVE-2024-36991 in Splunk</p>
                                <p className="mt-1 text-slate-400">Exploited a Path Traversal vulnerability to read configuration files and extract an encrypted LDAP password.</p>
                            </li>
                            <li className="mb-6 ml-6">
                                <span className="absolute flex items-center justify-center w-6 h-6 bg-slate-700 rounded-full -left-3 ring-8 ring-slate-900">2</span>
                                <h4 className="font-semibold text-emerald-400">Lateral Movement</h4>
                                <p className="text-sm text-slate-500">WinRM & GMSA Abuse</p>
                                <p className="mt-1 text-slate-400">Decrypted credentials to gain WinRM access, then abused Group Managed Service Account permissions to gain control of another user.</p>
                            </li>
                            <li className="ml-6">
                                <span className="absolute flex items-center justify-center w-6 h-6 bg-slate-700 rounded-full -left-3 ring-8 ring-slate-900">3</span>
                                <h4 className="font-semibold text-emerald-400">Privilege Escalation</h4>
                                <p className="text-sm text-slate-500">Splunk App Upload & PrintSpooler</p>
                                <p className="mt-1 text-slate-400">Leveraged a malicious Splunk app upload for a reverse shell, then exploited the PrintSpooler service to achieve SYSTEM privileges.</p>
                            </li>
                        </ol>
                    </Card>
                </AnimatedSection>

                <AnimatedSection id="projects" title="Personal Projects">
                    <Card className="p-8">
                        <h3 className="text-2xl font-bold mb-2 text-white">JAVELIN: Automated Penetration Testing Tool</h3>
                        <p className="text-slate-400 mb-4">An automated tool leveraging Deep Reinforcement Learning to identify and exploit system vulnerabilities, combining deep learning with traditional security tools to enhance efficiency.</p>
                        <div className="flex flex-wrap gap-2">
                            {["TensorFlow", "Nmap", "Metasploit", "Automation", "Machine Learning"].map(tag => (
                                <span key={tag} className="bg-slate-700 text-emerald-300 text-sm font-medium px-3 py-1 rounded-full">{tag}</span>
                            ))}
                        </div>
                    </Card>
                </AnimatedSection>

                <AnimatedSection id="education" title="Education & Certifications">
                    <div className="text-center">
                        <p className="text-xl text-white font-semibold">BSc (Hons) Computer Security (2:1)</p>
                        <p className="text-slate-400 mb-8">University of Plymouth, UK</p>
                        <div className="flex flex-wrap justify-center gap-3">
                            {certifications.map(cert => (
                                <span key={cert} className="bg-slate-800 border border-slate-700 text-slate-300 text-base font-medium px-4 py-2 rounded-lg">{cert}</span>
                            ))}
                            <span className="bg-emerald-900 border border-emerald-700 text-emerald-300 text-base font-medium px-4 py-2 rounded-lg">OSCP (In Progress)</span>
                        </div>
                    </div>
                </AnimatedSection>
            </main>

            <footer className="bg-slate-900 border-t border-slate-800 mt-16">
                <div className="container mx-auto px-6 py-8 text-center text-slate-400">
                    <p className="text-2xl font-bold text-white mb-2">Let's Connect</p>
                    <p className="mb-4">Feel free to reach out for collaborations or a friendly chat.</p>
                    <a href="mailto:ravindumahelrathnayaka@gmail.com" className="text-emerald-400 hover:underline transition text-lg">ravindumahelrathnayaka@gmail.com</a>
                    <p className="mt-8 text-sm text-slate-500">&copy; 2025 Ravindu Mahel Rathnayaka. All Rights Reserved.</p>
                </div>
            </footer>
        </div>
    );
}
