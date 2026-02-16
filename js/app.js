import { INTEREST_OPTIONS, SKILL_OPTIONS, COGNITIVE_QUESTIONS, PERSONALITY_QUESTIONS } from './constants.js';
import { dbService } from './db.js';
import { calculateInitialScores } from './utils.js';
import { geminiService } from './services.js';

class App {
    constructor() {
        this.state = {
            step: 'welcome',
            currentUser: null,
            profile: {
                name: '',
                email: '',
                password: '',
                age: 22,
                education: 'Bachelor',
                sscScore: '',
                hscScore: '',
                currentSkills: [],
                interests: [],
                dailyHabits: { sleep: 7, focus: 5, learning: 1 }
            },
            answers: {},
            finalResult: null
        };

        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.showSection(this.state.step);
    }

    cacheDOM() {
        this.sections = {
            welcome: document.getElementById('welcome'),
            signup: document.getElementById('signup'),
            login: document.getElementById('login'),
            profile: document.getElementById('profile'),
            assessment: document.getElementById('assessment'),
            multimodal: document.getElementById('multimodal'),
            analyzing: document.getElementById('analyzing'),
            result: document.getElementById('result'),
            status: document.getElementById('analyzing-status')
        };

        this.btnStart = document.getElementById('btn-start');
        this.btnLoginNav = document.getElementById('btn-login-nav');
        this.btnSignupNav = document.getElementById('btn-signup-nav');
        this.logo = document.getElementById('nav-logo');
        this.btnBeginTest = document.getElementById('btn-begin-test');

        this.signupForm = document.getElementById('signup-form');
        this.loginForm = document.getElementById('login-form');
    }

    bindEvents() {
        this.btnStart.addEventListener('click', () => this.setStep('signup'));
        this.btnLoginNav.addEventListener('click', () => this.setStep('login'));
        this.btnSignupNav.addEventListener('click', () => this.setStep('signup'));
        this.logo.addEventListener('click', () => this.setStep('welcome'));

        const linkToSignup = document.getElementById('link-to-signup');
        if (linkToSignup) {
            linkToSignup.addEventListener('click', () => this.setStep('signup'));
        }
        if (this.btnBeginTest) {
            this.btnBeginTest.addEventListener('click', () => this.startAssessment());
        }
        const btnSaveKey = document.getElementById('btn-save-key');
        if (btnSaveKey) {
            btnSaveKey.addEventListener('click', () => {
                const key = document.getElementById('input-api-key').value;
                if (key) {
                    localStorage.setItem('GEMINI_API_KEY', key);
                    this.finalizeAssessment();
                }
            });
        }

        if (this.signupForm) {
            this.signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }
        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
    }

    setStep(step) {
        this.state.step = step;
        this.showSection(step);
    }

    showSection(step) {
        Object.values(this.sections).forEach(section => {
            if (section) section.classList.remove('active');
        });
        if (this.sections[step]) {
            this.sections[step].classList.add('active');
        }

        // Update Nav visibility
        const navActions = document.getElementById('nav-actions');
        if (step === 'welcome' || step === 'login' || step === 'signup') {
            navActions.classList.remove('hidden');
        } else {
            navActions.classList.add('hidden');
        }
    }

    handleSignup(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email');

        if (dbService.findUser(email)) {
            alert("Email already exists. Please login.");
            this.setStep('login');
            return;
        }

        this.state.profile.name = formData.get('name');
        this.state.profile.email = email;
        this.state.profile.password = formData.get('password');

        const saved = dbService.saveUser({ ...this.state.profile });
        this.state.currentUser = saved;
        this.renderProfileSection();
        this.setStep('profile');
    }

    handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = formData.get('email').trim();
        const password = formData.get('password').trim();

        const user = dbService.findUser(email);
        if (user && user.password === password) {
            this.state.currentUser = user;
            const existing = dbService.getResult(user.id);
            if (existing) {
                this.state.finalResult = existing;
                this.renderResultSection();
                this.setStep('result');
            } else {
                this.renderProfileSection();
                this.setStep('profile');
            }
        } else {
            alert("Invalid credentials.");
        }
    }

    renderProfileSection() {
        // Sync profile state with currentUser if it exists and profile is empty
        if (this.state.currentUser && this.state.profile.interests.length === 0) {
            this.state.profile.name = this.state.currentUser.name || '';
            this.state.profile.email = this.state.currentUser.email || '';
            this.state.profile.interests = [...(this.state.currentUser.interests || [])];
            this.state.profile.currentSkills = [...(this.state.currentUser.currentSkills || [])];
        }

        const profileSection = this.sections.profile;
        profileSection.innerHTML = `
            <div class="container">
                <div class="glass-card" style="max-width: 800px; margin: 0 auto; padding: 40px; border-left: 4px solid var(--accent-indigo);">
                    <h2 style="font-size: 2rem; margin-bottom: 2rem; color: #818cf8;">Academic & Skill Calibration</h2>
                    <form id="profile-form" style="display: flex; flex-direction: column; gap: 30px;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                            <div class="form-group">
                                <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px;">Age</label>
                                <input type="number" name="age" value="${this.state.profile.age || 22}" style="width: 100%; background: #0f172a; border: 1px solid #1e293b; color: white; padding: 12px 16px; border-radius: 12px; outline: none;">
                            </div>
                            <div class="form-group">
                                <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px;">Current Education</label>
                                <select name="education" style="width: 100%; background: #0f172a; border: 1px solid #1e293b; color: white; padding: 12px 16px; border-radius: 12px; outline: none;">
                                    <option ${this.state.profile.education === 'SSC' ? 'selected' : ''}>SSC</option>
                                    <option ${this.state.profile.education === 'HSC' ? 'selected' : ''}>HSC</option>
                                    <option ${this.state.profile.education === 'Bachelor' ? 'selected' : ''}>Bachelor</option>
                                    <option ${this.state.profile.education === 'Master' ? 'selected' : ''}>Master</option>
                                    <option ${this.state.profile.education === 'PhD' ? 'selected' : ''}>PhD</option>
                                </select>
                            </div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                            <div class="form-group">
                                <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px;">SSC Result (%)</label>
                                <input type="text" name="sscScore" value="${this.state.profile.sscScore || ''}" placeholder="e.g. 85%" style="width: 100%; background: #0f172a; border: 1px solid #1e293b; color: white; padding: 12px 16px; border-radius: 12px; outline: none;">
                            </div>
                            <div class="form-group">
                                <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px;">HSC Result (%)</label>
                                <input type="text" name="hscScore" value="${this.state.profile.hscScore || ''}" placeholder="e.g. 90%" style="width: 100%; background: #0f172a; border: 1px solid #1e293b; color: white; padding: 12px 16px; border-radius: 12px; outline: none;">
                            </div>
                        </div>
                        <div class="form-group">
                            <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 12px;">Core Skills</label>
                            <div id="skill-options" style="display: flex; flex-wrap: wrap; gap: 10px;">
                                ${SKILL_OPTIONS.map(skill => `<button type="button" class="skill-pill ${this.state.profile.currentSkills.includes(skill) ? 'selected' : ''}" data-skill="${skill}">${skill}</button>`).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label style="display: block; font-size: 0.625rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 12px;">Industry Interests</label>
                            <div id="interest-options" style="display: flex; flex-wrap: wrap; gap: 10px;">
                                ${INTEREST_OPTIONS.map(interest => `<button type="button" class="interest-pill ${this.state.profile.interests.includes(interest) ? 'selected' : ''}" data-interest="${interest}">${interest}</button>`).join('')}
                            </div>
                        </div>
                        <button type="submit" class="btn-primary" style="padding: 20px; border-radius: 16px; font-weight: 700; margin-top: 20px;">Confirm Academic Profile</button>
                    </form>
                </div>
            </div>
        `;

        const form = document.getElementById('profile-form');
        const skillButtons = profileSection.querySelectorAll('.skill-pill');
        const interestButtons = profileSection.querySelectorAll('.interest-pill');

        skillButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const skill = btn.dataset.skill;
                if (this.state.profile.currentSkills.includes(skill)) {
                    this.state.profile.currentSkills = this.state.profile.currentSkills.filter(s => s !== skill);
                    btn.classList.remove('selected');
                } else {
                    this.state.profile.currentSkills.push(skill);
                    btn.classList.add('selected');
                }
            });
        });

        interestButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const interest = btn.dataset.interest;
                if (this.state.profile.interests.includes(interest)) {
                    this.state.profile.interests = this.state.profile.interests.filter(i => i !== interest);
                    btn.classList.remove('selected');
                } else {
                    this.state.profile.interests.push(interest);
                    btn.classList.add('selected');
                }
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(form);
            this.state.profile.age = parseInt(fd.get('age'));
            this.state.profile.education = fd.get('education');
            this.state.profile.sscScore = fd.get('sscScore');
            this.state.profile.hscScore = fd.get('hscScore');

            // Merge profile into currentUser to ensure interests are captured
            this.state.currentUser = { ...this.state.currentUser, ...this.state.profile };
            dbService.saveUser(this.state.currentUser);

            console.log("Profile confirmed:", this.state.currentUser);
            this.setStep('multimodal');
        });
    }

    startAssessment() {
        this.state.currentQuestionIndex = 0;
        this.state.assessmentType = 'cognitive';
        this.renderAssessment();
        this.setStep('assessment');
    }

    renderAssessment() {
        const questions = this.state.assessmentType === 'cognitive' ? COGNITIVE_QUESTIONS : PERSONALITY_QUESTIONS;
        const q = questions[this.state.currentQuestionIndex];
        const title = this.state.assessmentType === 'cognitive' ? "Cognitive Core" : "Personality DNA";
        const desc = this.state.assessmentType === 'cognitive' ? "Mapping logic, math, and pattern recognition." : "Calibrating leadership, EQ, and risk traits.";

        this.sections.assessment.innerHTML = `
            <div class="container">
                <div class="glass-card" style="max-width: 700px; margin: 0 auto; padding: 40px; text-align: center;">
                    <div style="margin-bottom: 40px;">
                        <h2 style="font-size: 2rem; color: #818cf8; margin-bottom: 10px;">${title}</h2>
                        <p style="color: #94a3b8; font-size: 0.875rem;">${desc}</p>
                        <div style="width: 100%; height: 4px; background: #1e293b; margin-top: 20px; border-radius: 2px;">
                            <div style="width: ${((this.state.currentQuestionIndex + 1) / questions.length) * 100}%; height: 100%; background: var(--accent-indigo); transition: width 0.3s ease;"></div>
                        </div>
                    </div>
                    <h3 style="font-size: 1.5rem; margin-bottom: 30px;">${q.text}</h3>
                    <div style="display: flex; flex-direction: column; gap: 15px;">
                        ${q.options.map(opt => `
                            <button class="opt-btn" data-score="${opt.score}">${opt.label}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        const optButtons = this.sections.assessment.querySelectorAll('.opt-btn');
        optButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.state.answers[q.id] = parseInt(btn.dataset.score);
                this.nextQuestion();
            });
        });
    }

    nextQuestion() {
        const questions = this.state.assessmentType === 'cognitive' ? COGNITIVE_QUESTIONS : PERSONALITY_QUESTIONS;
        if (this.state.currentQuestionIndex < questions.length - 1) {
            this.state.currentQuestionIndex++;
            this.renderAssessment();
        } else {
            if (this.state.assessmentType === 'cognitive') {
                this.state.assessmentType = 'personality';
                this.state.currentQuestionIndex = 0;
                this.renderAssessment();
            } else {
                this.finalizeAssessment();
            }
        }
    }

    async finalizeAssessment() {
        this.setStep('analyzing');
        this.sections.assessment.innerHTML = `
             <div class="container" style="text-align: center; padding-top: 100px;">
                <div class="spinner" style="margin: 0 auto 40px;"></div>
                <h2 style="font-size: 2.5rem; color: #818cf8; margin-bottom: 20px;">Decoding Human Potential...</h2>
                <p style="color: #64748b; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.2em;">Calculating Multi-Dimensional Growth Vectors</p>
            </div>
        `;

        try {
            const scores = calculateInitialScores(this.state.answers, [...COGNITIVE_QUESTIONS, ...PERSONALITY_QUESTIONS]);
            const initialResult = {
                profile: this.state.currentUser,
                cognitive: scores.cognitive,
                personality: scores.personality
            };

            console.log("Finalizing assessment with data:", initialResult);

            // Priority: LocalStorage (manual override) > Vite Env Variable > Placeholder
            let apiKey = localStorage.getItem('GEMINI_API_KEY') ||
                (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : null) ||
                '';

            if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
                // We'll proceed with the placeholder key, services.js will handle the mock response
                apiKey = 'PLACEHOLDER_API_KEY';
            }

            const analysis = await geminiService.getDeepAnalysis(initialResult, apiKey);

            const fullResult = { ...initialResult, analysis };
            this.state.finalResult = fullResult;
            dbService.saveResult(this.state.currentUser.id, fullResult);
            this.renderResultSection();
            this.setStep('result');
        } catch (e) {
            console.error(e);
            alert(e.message || "Analysis failed. Please check your network connection and API key.");
            this.setStep('welcome');
        }
    }

    renderResultSection() {
        const res = this.state.finalResult;
        this.sections.result.innerHTML = `
            <div class="container">
                <div class="glass-card" style="padding: 60px;">
                    <h2 style="font-size: 3rem; margin-bottom: 30px;">Potential <span class="gradient-text">Analysis</span></h2>
                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 40px;">
                        <div>
                            <div class="glass-card" style="padding: 30px; margin-bottom: 20px; border-top: 4px solid var(--accent-emerald);">
                                <h3 style="font-size: 0.75rem; color: #64748b; text-transform: uppercase;">Strength Score</h3>
                                <p style="font-size: 3rem; font-weight: 800; color: var(--accent-emerald);">${res.analysis.strengthScore}%</p>
                            </div>
                            <div class="glass-card" style="padding: 30px; border-top: 4px solid var(--accent-purple);">
                                <h3 style="font-size: 0.75rem; color: #64748b; text-transform: uppercase;">Automation Risk</h3>
                                <p style="font-size: 3rem; font-weight: 800; color: var(--accent-purple);">${res.analysis.automationRisk}%</p>
                            </div>
                        </div>
                        <div>
                            <h3 style="margin-bottom: 20px;">Top Suggested Domains</h3>
                            <div style="display: flex; flex-direction: column; gap: 15px;">
                                ${res.analysis.suggestedDomains.slice(0, 3).map(domain => `
                                    <div class="glass-card" style="padding: 20px; border: 1px solid rgba(255,255,255,0.1);">
                                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                                            <h4 style="font-size: 1.25rem;">${domain.name}</h4>
                                            <span style="font-size: 0.75rem; padding: 4px 12px; background: rgba(99,102,241,0.2); border-radius: 99px; color: var(--accent-indigo);">${domain.relevance}% Match</span>
                                        </div>
                                        <p style="color: #94a3b8; font-size: 0.875rem;">${domain.description}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 40px; text-align: center;">
                        <button id="btn-retake" class="btn-primary" style="padding: 15px 40px; border-radius: 99px;">Retake Assessment</button>
                    </div>
                </div>
            </div>
        `;

        const btnRetake = this.sections.result.querySelector('#btn-retake');
        if (btnRetake) {
            btnRetake.addEventListener('click', () => {
                if (this.state.currentUser) {
                    dbService.clearResult(this.state.currentUser.id);
                }
                this.state.finalResult = null;
                // Reset profile interests/skills for a clean retake
                this.state.profile.interests = [];
                this.state.profile.currentSkills = [];
                this.renderProfileSection();
                this.setStep('profile');
            });
        }
    }
}

// Global styles for pills and options
const style = document.createElement('style');
style.textContent = `
    .skill-pill, .interest-pill {
        background: #1e293b;
        border: 1px solid #334155;
        color: #94a3b8;
        padding: 8px 16px;
        border-radius: 12px;
        font-size: 0.75rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s;
    }
    .skill-pill.selected { background: var(--accent-indigo); color: white; border-color: var(--accent-indigo); }
    .interest-pill.selected { background: var(--accent-purple); color: white; border-color: var(--accent-purple); }
    
    .opt-btn {
        background: #0f172a;
        border: 1px solid #1e293b;
        color: white;
        padding: 20px;
        border-radius: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
    }
    .opt-btn:hover { background: #1e293b; border-color: var(--accent-indigo); }

    .spinner {
        width: 64px;
        height: 64px;
        border: 4px solid rgba(99, 102, 241, 0.2);
        border-top-color: var(--accent-indigo);
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
`;
document.head.appendChild(style);

new App();
