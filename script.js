document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(6, 11, 25, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.background = 'rgba(6, 11, 25, 0.9)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Dash menu interaction
    const dashMenuItems = document.querySelectorAll('.dash-menu li');
    dashMenuItems.forEach(item => {
        item.addEventListener('click', () => {
            dashMenuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Simple reveal animation
    const revealElements = document.querySelectorAll('.feature-card, .step, .benefit-item, .testimonial-card');

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    };

    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        revealObserver.observe(el);
    });

    // --- API INTEGRATION ---
    const API_BASE_URL = 'http://localhost:8000/api';

    // 1. Authentication (Login / Signup)
    const isLoginPage = window.location.pathname.includes('login.html');
    const isSignupPage = window.location.pathname.includes('signup.html');

    if (isLoginPage) {
        const loginForm = document.querySelector('form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = loginForm.querySelector('input[type="email"]').value;
                const password = loginForm.querySelector('input[type="password"]').value;
                const btn = loginForm.querySelector('button');
                const origText = btn.innerText;
                btn.innerText = 'Logging in...';

                try {
                    const res = await fetch(`${API_BASE_URL}/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        localStorage.setItem('lexai_token', data.access_token);
                        window.location.href = 'index.html';
                    } else {
                        alert(data.detail || 'Login failed');
                    }
                } catch (err) {
                    alert('Server error');
                } finally {
                    btn.innerText = origText;
                }
            });
        }
    }

    if (isSignupPage) {
        const signupForm = document.querySelector('form');
        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const inputs = signupForm.querySelectorAll('input');
                const name = inputs[0].value;
                const email = inputs[1].value;
                const password = inputs[3].value; // 0=name, 1=email, 2=firm, 3=pass, 4=confirm, 5=checkbox
                const btn = signupForm.querySelector('button');
                const origText = btn.innerText;
                btn.innerText = 'Creating account...';

                try {
                    const res = await fetch(`${API_BASE_URL}/signup`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, password })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        localStorage.setItem('lexai_token', data.access_token);
                        window.location.href = 'index.html';
                    } else {
                        alert(data.detail || 'Sign up failed');
                    }
                } catch (err) {
                    alert('Server error');
                } finally {
                    btn.innerText = origText;
                }
            });
        }
    }

    // 2. Research Assistant
    const isResearchPage = window.location.pathname.includes('research.html');
    if (isResearchPage) {
        const sendBtn = document.querySelector('.send-btn');
        const textarea = document.querySelector('.input-wrapper textarea');
        const chatContent = document.querySelector('.chat-content');

        if (sendBtn && textarea) {
            sendBtn.addEventListener('click', async () => {
                const query = textarea.value.trim();
                if (!query) return;

                // Add user message to UI
                textarea.value = '';
                const userRow = document.createElement('div');
                userRow.className = 'chat-message-row';
                userRow.innerHTML = `
                    <div class="avatar user"><i class="fa-solid fa-user"></i></div>
                    <div class="message-content"><p>${query}</p></div>
                `;
                // Insert before the spacer
                const spacer = chatContent.querySelector('div[style="height:100px;"]');
                chatContent.insertBefore(userRow, spacer);
                userRow.scrollIntoView({ behavior: 'smooth' });

                // Add loading AI row
                const aiRow = document.createElement('div');
                aiRow.className = 'chat-message-row';
                aiRow.innerHTML = `
                    <div class="avatar ai"><i class="fa-solid fa-gavel"></i></div>
                    <div class="message-content"><p><em>Analyzing legal database...</em></p></div>
                `;
                chatContent.insertBefore(aiRow, spacer);

                try {
                    const res = await fetch(`${API_BASE_URL}/research`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ query })
                    });
                    const data = await res.json();

                    if (res.ok) {
                        let citationHtml = '';
                        if (data.cases) {
                            data.cases.forEach(c => citationHtml += `<span class="tag"><i class="fa-solid fa-book"></i> ${c}</span>`);
                        }
                        if (data.statutes) {
                            data.statutes.forEach(s => citationHtml += `<span class="tag"><i class="fa-solid fa-book"></i> ${s}</span>`);
                        }

                        aiRow.innerHTML = `
                            <div class="avatar ai"><i class="fa-solid fa-gavel"></i></div>
                            <div class="message-content">
                                <p>${data.summary}</p>
                                ${(data.cases && data.cases.length > 0) ? `
                                <div class="structured-card">
                                    <h4><i class="fa-solid fa-landmark"></i> Retrieved Authorities</h4>
                                    <div class="citation-tags">${citationHtml}</div>
                                </div>
                                ` : ''}
                            </div>
                        `;
                    } else {
                        aiRow.querySelector('p').innerHTML = `<span style="color: red;">Error: ${data.detail || 'Could not fetch response'}</span>`;
                    }
                } catch (err) {
                    aiRow.querySelector('p').innerHTML = `<span style="color: red;">Server connection error.</span>`;
                }
                aiRow.scrollIntoView({ behavior: 'smooth' });
            });
        }
    }

    // 3. Legal Drafting Tool
    const isDraftingPage = window.location.pathname.includes('drafting.html');
    if (isDraftingPage) {
        const generateBtn = document.querySelector('.generator-panel .btn-primary');
        const docContent = document.querySelector('.doc-content');
        const docTitle = document.querySelector('.doc-title');

        if (generateBtn && docContent) {
            generateBtn.addEventListener('click', async () => {
                const typeSelect = document.querySelector('.generator-panel select');
                const inputs = document.querySelectorAll('.generator-panel input');
                const textarea = document.querySelector('.generator-panel textarea');

                const payload = {
                    draft_type: typeSelect.value,
                    client_name: inputs[0].value || 'Client',
                    opposing_party: inputs[1].value || 'Opposing Party',
                    jurisdiction: inputs[2].value || 'Jurisdiction',
                    legal_issue: textarea.value || 'General Issue'
                };

                const origText = generateBtn.innerHTML;
                generateBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating...';
                generateBtn.disabled = true;

                try {
                    const res = await fetch(`${API_BASE_URL}/draft`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (res.ok) {
                        docTitle.innerText = payload.draft_type.toUpperCase();
                        // Format the newlines into paragraph tags
                        const formattedText = data.document.split('\n').filter(p => p.trim() !== '').map(p => `<p>${p}</p>`).join('');
                        docContent.innerHTML = formattedText;
                    } else {
                        alert('Error generating draft: ' + data.detail);
                    }
                } catch (err) {
                    alert('Server connection error.');
                } finally {
                    generateBtn.innerHTML = origText;
                    generateBtn.disabled = false;
                }
            });
        }
    }

    // 4. Compliance Analysis
    const isCompliancePage = window.location.pathname.includes('compliance.html');
    if (isCompliancePage) {
        const analyzeBtn = document.querySelector('.upload-section .btn-primary');
        const textarea = document.querySelector('.textarea-box');
        const resultsSection = document.querySelector('.results-section');

        if (analyzeBtn && textarea) {
            analyzeBtn.addEventListener('click', async () => {
                const text = textarea.value.trim();
                // For file upload demo, we'll just fall back to textarea if no file is present
                // Assuming File input is handled manually if implemented, but we just use pure text for now.

                if (!text) {
                    alert('Please paste some text for analysis.');
                    return;
                }

                const origText = analyzeBtn.innerHTML;
                analyzeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';
                analyzeBtn.disabled = true;

                try {
                    const formData = new FormData();
                    formData.append('text', text);

                    const res = await fetch(`${API_BASE_URL}/compliance`, {
                        method: 'POST',
                        body: formData // multipart/form-data handles dict implicitly via FormData
                    });
                    const data = await res.json();

                    if (res.ok) {
                        // Render results
                        let risksHtml = '';
                        if (data.risks && data.risks.length > 0) {
                            data.risks.forEach(risk => {
                                risksHtml += `
                                <div class="risk-card">
                                    <h4><i class="fa-solid fa-triangle-exclamation"></i> Legal Risk Detected</h4>
                                    <p>${risk}</p>
                                </div>`;
                            });
                        } else {
                            risksHtml = `<p style="color: #6ee7b7;">No critical risks detected.</p>`;
                        }

                        let recsHtml = '';
                        if (data.recommendations && data.recommendations.length > 0) {
                            data.recommendations.forEach(rec => {
                                recsHtml += `
                                <div class="recommendation-card">
                                    <h4><i class="fa-solid fa-check-circle"></i> AI Recommendation</h4>
                                    <p>${rec}</p>
                                </div>`;
                            });
                        }

                        resultsSection.innerHTML = `
                            <h3 style="margin-bottom: 30px; font-size: 1.5rem; text-align: center;">Analysis Results</h3>
                            <div class="score-circle">
                                <span>${data.score}<small style="font-size:1.2rem;">/100</small></span>
                                <p>Score</p>
                            </div>
                            <h3 style="font-size: 1.3rem; margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">Potential Risks Found</h3>
                            ${risksHtml}
                            <h3 style="font-size: 1.3rem; margin-bottom: 20px; margin-top: 40px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px;">AI Recommendations</h3>
                            ${recsHtml}
                        `;
                    } else {
                        alert('Error analyzing document.');
                    }
                } catch (err) {
                    alert('Server connection error.');
                } finally {
                    analyzeBtn.innerHTML = origText;
                    analyzeBtn.disabled = false;
                }
            });
        }
    }
});
