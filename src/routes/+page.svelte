<script lang="ts">
	import { client } from '$lib/convex';
	import { api } from '../../convex/_generated/api';

	let faqOpen = $state<number | null>(null);

	let showConsultModal = $state(false);
	let consultName = $state('');
	let consultEmail = $state('');
	let consultPhone = $state('');
	let consultCompany = $state('');
	let consultMessage = $state('');
	let consultServices = $state<string[]>([]);
	let consultSubmitting = $state(false);
	let consultDone = $state(false);

	function toggleFaq(idx: number) {
		faqOpen = faqOpen === idx ? null : idx;
	}

	function toggleService(svc: string) {
		if (consultServices.includes(svc)) {
			consultServices = consultServices.filter(s => s !== svc);
		} else {
			consultServices = [...consultServices, svc];
		}
	}

	function submitConsultation() {
		if (!consultName || !consultEmail || consultServices.length === 0) return;
		consultSubmitting = true;
		const msg = `*Nouvelle demande de consultation - EduSafe.Space*

*Nom:* ${consultName}
*Email:* ${consultEmail}
${consultPhone ? `*Téléphone:* ${consultPhone}` : ''}
${consultCompany ? `*Société:* ${consultCompany}` : ''}
*Services:* ${consultServices.join(', ')}
${consultMessage ? `*Message:* ${consultMessage}` : ''}`;
		const whatsappUrl = `https://wa.me/212632162018?text=${encodeURIComponent(msg)}`;
		client.mutation(api.mutations.consultations.create, {
			name: consultName,
			email: consultEmail,
			phone: consultPhone || undefined,
			company: consultCompany || undefined,
			services: consultServices,
			message: consultMessage || undefined,
		}).then(() => {
			consultDone = true;
		}).catch((e: unknown) => {
			console.error('Submission failed', e);
		}).finally(() => {
			consultSubmitting = false;
		});
		const a = document.createElement('a');
		a.href = whatsappUrl;
		a.target = '_blank';
		a.rel = 'noopener noreferrer';
		a.click();
		a.remove();
	}

	function openConsultModal() {
		consultDone = false;
		consultName = '';
		consultEmail = '';
		consultPhone = '';
		consultCompany = '';
		consultMessage = '';
		consultServices = [];
		showConsultModal = true;
	}

	const availableServices = [
		'Workflow Audit',
		'Team Training',
		'Agent System Build',
		'Strategy Consulting',
		'Data Sovereignty Setup',
		'Governance & Compliance',
	];

	const programs = [
		{
			num: '01',
			title: 'Audit',
			desc: 'Nous auditions d\'abord vos flux de travail opérationnels. Nous trions ce qui nécessite une IA agentique de ce qui relève de simples règles de base de données, évitant ainsi des budgets gonflés et des taux d\'échec élevés.',
			stats: [
				{ value: '95%', label: 'Workflow Accuracy' },
				{ value: '60%', label: 'Cost Reduction' },
				{ value: '40+', label: 'Enterprises Audited' },
			]
		},
		{
			num: '02',
			title: 'Simulate',
			desc: 'Vos équipes s\'entraînent dans des environnements simulés utilisant des données de flux réels, acquérant une compétence pratique avant la mise en production. Pas de théorie — que de la pratique.',
			stats: [
				{ value: '500+', label: 'Engineers Trained' },
				{ value: '12wk', label: 'Simulation Track' },
				{ value: '85%', label: 'Skill Retention' },
			]
		},
		{
			num: '03',
			title: 'Build',
			desc: 'Nous concevons des systèmes multi-agents prêts pour la production et formons activement votre équipe interne afin que vous conserviez une souveraineté et une propriété complètes.',
			stats: [
				{ value: '15+', label: 'Agent Systems Built' },
				{ value: '600h', label: 'Hours Saved / Month' },
				{ value: '100%', label: 'Data Sovereignty' },
			]
		},
	];

	const portfolio = [
		{ type: 'Consulting', funds: '$2.4M', fundsLabel: 'Value Delivered', growth: '600h', growthLabel: 'Hours Saved / Month', roi: '28x', roiLabel: 'Efficiency ROI', deals: '92%', dealsLabel: 'Client Retention', bg: '#1a1a1a' },
		{ type: 'Training', funds: '500+', fundsLabel: 'Engineers Trained', growth: '85%', growthLabel: 'Skill Retention', roi: '12wk', roiLabel: 'Program Duration', deals: '4.8/5', dealsLabel: 'Avg Rating', bg: '#222' },
		{ type: 'Sovereign AI', funds: '$1.8M', fundsLabel: 'Infra Built', growth: '15+', growthLabel: 'Agent Systems', roi: '100%', roiLabel: 'Local Ownership', deals: '3', dealsLabel: 'Cities Active', bg: '#2a2a2a' },
		{ type: 'Strategy', funds: '40+', fundsLabel: 'Executives Trained', growth: '160h', growthLabel: 'Paperwork Eliminated', roi: '5min', roiLabel: 'Reporting Time', deals: '100%', dealsLabel: 'Adoption Rate', bg: '#333' },
	];

	const testimonials = [
		{
			name: 'Dr. Youssef Benali',
			position: 'CTO, Moroccan Enterprise Group',
			text: 'EduSafe.Space a transformé notre approche de l\'IA. Au lieu de vendre du rêve, ils ont audité nos flux réels, formé nos équipes, et livré des systèmes que nous contrôlons entièrement. Le résultat parle de lui-même.',
		},
		{
			name: 'Sarah El Khoury',
			position: 'VP Engineering, Fintech Casablanca',
			text: 'La formation en environnement simulé a changé la donne. Nos ingénieurs ont acquis des compétences pratiques sans risquer la production. Le taux de rétention de 85% après 6 mois est sans précédent.',
		},
		{
			name: 'Amine Tazi',
			position: 'Founder, Rabat AI Lab',
			text: 'Ce qui distingue EduSafe.Space, c\'est leur honnêteté. Ils disent non quand l\'IA n\'est pas la solution. Cette rigueur nous a évité des investissements inutiles et concentré sur ce qui compte vraiment.',
		},
	];

	const faqs = [
		{
			q: 'What is the Audit. Simulate. Build. methodology?',
			a: 'It is our three-phase approach to AI adoption. First, we audit operational workflows to identify where agentic AI adds value. Second, we train teams inside simulated environments using real workflow data. Third, we build production-ready systems while upskilling your internal team to retain sovereignty.',
		},
		{
			q: 'What makes EduSafe.Space different from other AI consultancies?',
			a: 'We do not sell AI first. We audit first. Most AI projects fail because they automate the wrong thing. Our process starts with understanding your workflows and sorting what needs AI, what needs simpler rules, and what should not be built at all. That alone prevents bloated budgets.',
		},
		{
			q: 'Is EduSafe.Space focused only on the Moroccan market?',
			a: 'We are rooted in El Jadida and designed for the Moroccan and North African market, but our methodology and tools work anywhere. Our focus on local infrastructure, data sovereignty, and practical training is especially valuable for emerging markets.',
		},
		{
			q: 'What does the Simulation Track involve?',
			a: 'Our intensive twelve-week certification program. Cohorts are split by skill level, the work is capstone-based, and instruction comes from engineers who build daily. Teams work with their own data in simulated environments.',
		},
		{
			q: 'Who should apply for your programs?',
			a: 'Any organization that wants to adopt agentic AI responsibly. Whether you are a startup looking to integrate AI into your product, an enterprise wanting to optimize workflows, or a government body exploring sovereign AI infrastructure.',
		},
	];

	const blogPosts = [
		{
			title: 'Why Most AI Projects Fail (and How to Fix It)',
			author: 'Team EduSafe.Space',
			category: 'Insights',
			date: 'May 15, 2026',
		},
		{
			title: 'Building Sovereign AI Infrastructure in Morocco',
			author: 'Technical Director',
			category: 'Engineering',
			date: 'April 28, 2026',
		},
		{
			title: 'The Simulation Track: Learning by Building',
			author: 'Training Director',
			category: 'Education',
			date: 'April 10, 2026',
		},
		{
			title: 'Audit First: A Practical Guide to AI Readiness',
			author: 'Strategy Lead',
			category: 'Methodology',
			date: 'March 22, 2026',
		},
	];
</script>

<svelte:head>
	<title>EduSafe.Space — Audit. Simulate. Build.</title>
	<meta name="description" content="Optimized Agentic AI Integration and Practical Engineering Training for Morocco. Audit workflows, simulate environments, build sovereign agent systems." />
</svelte:head>

<!-- ═══════════════════════════════════
     HERO
     ═══════════════════════════════════ -->
<section class="hero-section">
	<div class="hero-inner">
		<div class="hero-badge">
			<span class="badge-dot"></span>
			EduSafe.Space Labs
		</div>
		<h1 class="hero-title">
			Audit.<br />
			Simulate.<br />
			Build.
		</h1>
		<p class="hero-desc">
			Backing the very best AI builders — transforming visionary ideas into real-world growth.
			We separate AI hype from reality and build sovereign systems that actually work.
		</p>
		<div class="hero-actions">
			<button onclick={openConsultModal} class="btn-primary hero-btn">Apply for Consultation</button>
			<a href="#programs" class="hero-link">Our Programs</a>
		</div>
	</div>
</section>

<!-- ═══════════════════════════════════
     PROGRAMS
     ═══════════════════════════════════ -->
<section class="programs-section" id="programs">
	<div class="section-label">Our Programs</div>
	<div class="programs-header">
		<div>
			<h2 class="programs-heading">Audit. Simulate. Build.</h2>
			<p class="programs-sub">End-to-end support from workflow audit to production deployment.</p>
		</div>
		<button onclick={openConsultModal} class="btn-primary">Apply Now</button>
	</div>

	<div class="program-cards">
		{#each programs as prog}
			<div class="program-card">
				<div class="program-card-badge">{prog.num}</div>
				<h3 class="program-card-title">{prog.title}</h3>
				<p class="program-card-desc">{prog.desc}</p>
				<div class="program-stats">
					{#each prog.stats as stat}
						<div class="stat-item">
							<span class="stat-value">{stat.value}</span>
							<span class="stat-label">{stat.label}</span>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</section>

<!-- ═══════════════════════════════════
     CAPITAL / SUPPORT
     ═══════════════════════════════════ -->
<section class="capital-section">
	<div class="section-label">Smart Capital</div>
	<div class="capital-grid">
		<div class="capital-card capital-card-dark">
			<div class="capital-card-type">Incubation</div>
			<h3 class="capital-card-title">End-End Support</h3>
			<p class="capital-card-desc">From funding to GTM. Unique approach beyond capital.</p>
			<ul class="capital-list">
				<li>Workflow Audit & Strategy</li>
				<li>Training & Simulation</li>
				<li>Agent System Architecture</li>
				<li>GTM & Deployment Support</li>
				<li>Data Sovereignty Setup</li>
				<li>Governance & Compliance</li>
			</ul>
			<button onclick={openConsultModal} class="btn-primary" style="margin-top:20px;">Learn More</button>
		</div>
		<div class="capital-card">
			<div class="capital-card-type">Acceleration</div>
			<h3 class="capital-card-title">Fast-Track Program</h3>
			<p class="capital-card-desc">Intensive 30-45 day sprint for teams nearing deployment.</p>
			<ul class="capital-list">
				<li>Rapid Workflow Audit</li>
				<li>Team Upskilling Sprint</li>
				<li>MVP Agent Build</li>
				<li>Production Readiness</li>
				<li>Evaluation Framework</li>
			</ul>
			<button onclick={openConsultModal} class="btn-primary" style="margin-top:20px;">Learn More</button>
		</div>
		<div class="capital-card capital-card-dark">
			<div class="capital-card-type">Investment</div>
			<h3 class="capital-card-title">Strategic Partnership</h3>
			<p class="capital-card-desc">For organizations building sovereign AI infrastructure.</p>
			<ul class="capital-list">
				<li>Joint Venture Structure</li>
				<li>Revenue Share Models</li>
				<li>Long-term Support</li>
				<li>Infrastructure Co-ownership</li>
				<li>Talent Pipeline</li>
			</ul>
			<button onclick={openConsultModal} class="btn-primary" style="margin-top:20px;">Learn More</button>
		</div>
	</div>

	<div class="capital-cta">
		<p class="capital-cta-text">We do the possible. In AI, it takes an entire ecosystem to transform ideas into industry leaders. With strategic auditing, GTM support, and top-tier partnerships — we set you up for unparalleled growth.</p>
		<button onclick={openConsultModal} class="btn-primary">Apply for Consultation</button>
	</div>
</section>

<!-- ═══════════════════════════════════
     PORTFOLIO
     ═══════════════════════════════════ -->
<section class="portfolio-section">
	<div class="section-label">Our Impact</div>
	<div class="portfolio-grid">
		{#each portfolio as item, i}
			<div class="portfolio-card" style="background: {item.bg};">
				<div class="portfolio-type">{item.type}</div>
				<div class="portfolio-metrics">
					<div class="portfolio-metric">
						<span class="portfolio-value">{item.funds}</span>
						<span class="portfolio-label">{item.fundsLabel}</span>
					</div>
					<div class="portfolio-metric">
						<span class="portfolio-value">{item.growth}</span>
						<span class="portfolio-label">{item.growthLabel}</span>
					</div>
					<div class="portfolio-metric">
						<span class="portfolio-value">{item.roi}</span>
						<span class="portfolio-label">{item.roiLabel}</span>
					</div>
					<div class="portfolio-metric">
						<span class="portfolio-value">{item.deals}</span>
						<span class="portfolio-label">{item.dealsLabel}</span>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<!-- ═══════════════════════════════════
     TESTIMONIALS
     ═══════════════════════════════════ -->
<section class="testimonials-section">
	<div class="section-label">Testimonials</div>
	<h2 class="testimonials-heading">Don't take our word for it</h2>
	<div class="testimonial-grid">
		{#each testimonials as t}
			<div class="testimonial-card">
				<div class="testimonial-header">
					<div class="testimonial-avatar">
						<div class="testimonial-avatar-inner">
							<div class="testimonial-avatar-placeholder" style="background: var(--color-orange);">{t.name.charAt(0)}</div>
						</div>
					</div>
					<div class="testimonial-info">
						<div class="testimonial-name">{t.name}</div>
						<div class="testimonial-pos">{t.position}</div>
					</div>
				</div>
				<div class="testimonial-body">
					<p class="testimonial-text">{t.text}</p>
				</div>
			</div>
		{/each}
	</div>
</section>

<!-- ═══════════════════════════════════
     FAQ
     ═══════════════════════════════════ -->
<section class="faq-section">
	<div class="section-label">FAQ</div>
	<h2 class="faq-heading">Most Common Questions</h2>
	<p class="faq-sub">No worries, here you can find all the answers</p>
	<div class="faq-list">
		{#each faqs as faq, i}
			<div class="faq-item" class:faq-item-open={faqOpen === i}>
				<button class="faq-question" onclick={() => toggleFaq(i)}>
					<span>{faq.q}</span>
					<span class="faq-icon">{faqOpen === i ? '−' : '+'}</span>
				</button>
				{#if faqOpen === i}
					<div class="faq-answer">
						<p>{faq.a}</p>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</section>

<!-- ═══════════════════════════════════
     BLOG / NEWS
     ═══════════════════════════════════ -->
<section class="blog-section">
	<div class="blog-header">
		<div>
			<div class="section-label">Latest News</div>
			<h2 class="blog-heading">From the Lab</h2>
		</div>
		<a href="/blog" class="btn-primary">Visit our blog</a>
	</div>
	<div class="blog-grid">
		{#each blogPosts as post}
			<a href="/blog" class="blog-card">
				<div class="blog-card-image">
					<div class="blog-card-image-placeholder"></div>
				</div>
				<div class="blog-card-body">
					<div class="blog-card-meta">
						<span class="blog-card-category">{post.category}</span>
						<span class="blog-card-date">{post.date}</span>
					</div>
					<h3 class="blog-card-title">{post.title}</h3>
					<p class="blog-card-author">by {post.author}</p>
				</div>
			</a>
		{/each}
	</div>
</section>

<!-- ═══════════════════════════════════
     CONSULTATION MODAL
     ═══════════════════════════════════ -->
{#if showConsultModal}
	<div class="modal-overlay" onclick={consultDone ? () => showConsultModal = false : undefined}>
		<div class="modal-dialog" onclick={(e) => e.stopPropagation()}>
			<button class="modal-close" onclick={() => showConsultModal = false}>×</button>
			{#if consultDone}
				<div class="modal-done">
					<h3 class="modal-done-title">Thank You!</h3>
					<p class="modal-done-text">Your consultation request has been submitted. We will contact you shortly via WhatsApp.</p>
					<button onclick={() => showConsultModal = false} class="btn-primary">Close</button>
				</div>
			{:else}
				<h3 class="modal-title">Apply for Consultation</h3>
				<p class="modal-sub">Tell us about your needs and we'll get back to you.</p>
				<form onsubmit={(e) => { e.preventDefault(); submitConsultation(); }} class="modal-form">
					<div class="modal-field">
						<label for="consult-name" class="modal-label">Name *</label>
						<input id="consult-name" type="text" bind:value={consultName} class="modal-input" required placeholder="Your full name" />
					</div>
					<div class="modal-field">
						<label for="consult-email" class="modal-label">Email *</label>
						<input id="consult-email" type="email" bind:value={consultEmail} class="modal-input" required placeholder="your@email.com" />
					</div>
					<div class="modal-row">
						<div class="modal-field">
							<label for="consult-phone" class="modal-label">Phone</label>
							<input id="consult-phone" type="tel" bind:value={consultPhone} class="modal-input" placeholder="+212 XXX XXX XXX" />
						</div>
						<div class="modal-field">
							<label for="consult-company" class="modal-label">Company</label>
							<input id="consult-company" type="text" bind:value={consultCompany} class="modal-input" placeholder="Company name" />
						</div>
					</div>
					<div class="modal-field">
						<label class="modal-label">Services Interested In *</label>
						<div class="modal-checkboxes">
							{#each availableServices as svc}
								<label class="modal-checkbox">
									<input type="checkbox" checked={consultServices.includes(svc)} onchange={() => toggleService(svc)} />
									<span>{svc}</span>
								</label>
							{/each}
						</div>
					</div>
					<div class="modal-field">
						<label for="consult-msg" class="modal-label">Message (optional)</label>
						<textarea id="consult-msg" bind:value={consultMessage} class="modal-textarea" rows="3" placeholder="Tell us about your project..."></textarea>
					</div>
					<button type="submit" class="btn-primary" disabled={consultSubmitting}>
						{consultSubmitting ? 'Submitting...' : 'Submit & Contact via WhatsApp'}
					</button>
				</form>
			{/if}
		</div>
	</div>
{/if}

<!-- ═══════════════════════════════════
     FOOTER
     ═══════════════════════════════════ -->
<footer class="page-footer">
	<div class="footer-grid">
		<div class="footer-col">
			<div class="footer-brand">EduSafe.Space</div>
			<p class="footer-desc">Audit. Simulate. Build. — Sovereign AI for Morocco and beyond.</p>
		</div>
		<div class="footer-col">
			<div class="footer-col-title">Quick Links</div>
			<a href="/" class="footer-link">Home</a>
			<a href="/apply" class="footer-link">Apply Now</a>
			<a href="#programs" class="footer-link">Programs</a>
			<a href="/blog" class="footer-link">Blog</a>
		</div>
		<div class="footer-col">
			<div class="footer-col-title">Legal</div>
			<a href="#" class="footer-link">Privacy Policy</a>
			<a href="#" class="footer-link">Cookie Policy</a>
			<a href="#" class="footer-link">Terms of Service</a>
		</div>
		<div class="footer-col">
			<div class="footer-col-title">Connect</div>
			<div class="footer-social">
				<a href="#" class="footer-social-link">Telegram</a>
				<a href="#" class="footer-social-link">X/Twitter</a>
				<a href="#" class="footer-social-link">LinkedIn</a>
				<a href="#" class="footer-social-link">Medium</a>
			</div>
		</div>
	</div>
	<div class="footer-bottom">
		<p>© 2026 All rights reserved by EduSafe.Space Labs.</p>
	</div>
</footer>

<style>
	/* ─── SECTION LABEL ─── */
	.section-label {
		font-family: var(--font-mono);
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-ink-dim);
		margin-bottom: 16px;
	}

	/* ─── HERO ─── */
	.hero-section {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 85vh;
		padding: 80px 24px 60px;
		text-align: center;
	}

	.hero-inner {
		max-width: 900px;
		width: 100%;
	}

	.hero-badge {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--color-ink-dim);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-bottom: 32px;
	}

	.badge-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-orange);
	}

	.hero-title {
		font-family: var(--font-display);
		font-size: clamp(72px, 15vw, 160px);
		font-weight: 400;
		line-height: 0.88;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 32px;
		letter-spacing: 0.01em;
	}

	.hero-desc {
		font-family: var(--font-sans);
		font-size: 18px;
		line-height: 1.6;
		color: var(--color-ink-muted);
		max-width: 640px;
		margin: 0 auto 40px;
	}

	.hero-actions {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 24px;
		flex-wrap: wrap;
	}

	.hero-btn {
		font-size: 15px;
		padding: 14px 32px;
	}

	.hero-link {
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--color-ink);
		text-transform: uppercase;
		letter-spacing: 0.02em;
		text-decoration: none;
		transition: opacity 0.2s ease;
	}

	.hero-link:hover {
		opacity: 0.6;
	}

	/* ─── PROGRAMS ─── */
	.programs-section {
		padding: 80px 24px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.programs-header {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 48px;
	}

	.programs-heading {
		font-family: var(--font-display);
		font-size: clamp(48px, 8vw, 96px);
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0;
		letter-spacing: 0.01em;
	}

	.programs-sub {
		font-family: var(--font-sans);
		font-size: 16px;
		color: var(--color-ink-muted);
		margin: 12px 0 0;
	}

	.program-cards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
	}

	.program-card {
		background: var(--color-paper-warm);
		border: 1px solid var(--color-border-mid);
		padding: 32px 28px;
		display: flex;
		flex-direction: column;
	}

	.program-card-badge {
		font-family: var(--font-mono);
		font-size: 13px;
		color: var(--color-orange);
		margin-bottom: 12px;
	}

	.program-card-title {
		font-family: var(--font-display);
		font-size: 48px;
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 16px;
	}

	.program-card-desc {
		font-family: var(--font-sans);
		font-size: 14px;
		line-height: 1.6;
		color: var(--color-ink-muted);
		margin: 0 0 24px;
		flex: 1;
	}

	.program-stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		border-top: 1px solid var(--color-border);
		padding-top: 20px;
	}

	.stat-item {
		text-align: center;
	}

	.stat-value {
		display: block;
		font-family: var(--font-mono);
		font-size: 20px;
		font-weight: 500;
		color: var(--color-orange);
	}

	.stat-label {
		display: block;
		font-family: var(--font-mono);
		font-size: 10px;
		color: var(--color-ink-dim);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-top: 4px;
	}

	/* ─── CAPITAL ─── */
	.capital-section {
		background: var(--color-paper-warm);
		padding: 80px 24px;
	}

	.capital-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.capital-card {
		background: var(--color-paper);
		border: 1px solid var(--color-border-mid);
		padding: 32px 28px;
		display: flex;
		flex-direction: column;
	}

	.capital-card-dark {
		background: var(--color-charcoal);
		color: var(--color-paper-warm);
	}

	.capital-card-dark .capital-card-title,
	.capital-card-dark .capital-card-desc,
	.capital-card-dark .capital-list li {
		color: var(--color-paper-warm);
	}

	.capital-card-type {
		font-family: var(--font-mono);
		font-size: 13px;
		color: var(--color-orange);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-bottom: 12px;
	}

	.capital-card-title {
		font-family: var(--font-display);
		font-size: 36px;
		font-weight: 400;
		line-height: 0.95;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 12px;
	}

	.capital-card-desc {
		font-family: var(--font-sans);
		font-size: 14px;
		line-height: 1.6;
		color: var(--color-ink-muted);
		margin: 0 0 20px;
	}

	.capital-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex: 1;
	}

	.capital-list li {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink-dim);
		padding-left: 16px;
		position: relative;
		line-height: 1.5;
	}

	.capital-list li::before {
		content: '→';
		position: absolute;
		left: 0;
		color: var(--color-orange);
	}

	.capital-cta {
		text-align: center;
		max-width: 700px;
		margin: 60px auto 0;
	}

	.capital-cta-text {
		font-family: var(--font-sans);
		font-size: 16px;
		line-height: 1.7;
		color: var(--color-ink-muted);
		margin: 0 0 24px;
	}

	/* ─── PORTFOLIO ─── */
	.portfolio-section {
		padding: 80px 24px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.portfolio-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;
	}

	.portfolio-card {
		padding: 28px 24px;
		display: flex;
		flex-direction: column;
		gap: 20px;
		color: #fff;
	}

	.portfolio-type {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-orange);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.portfolio-metrics {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}

	.portfolio-metric {
		display: flex;
		flex-direction: column;
	}

	.portfolio-value {
		font-family: var(--font-display);
		font-size: 32px;
		font-weight: 400;
		line-height: 1;
		color: #fff;
	}

	.portfolio-label {
		font-family: var(--font-mono);
		font-size: 10px;
		color: rgba(255,255,255,0.6);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-top: 4px;
	}

	/* ─── TESTIMONIALS ─── */
	.testimonials-section {
		background: var(--color-paper-warm);
		padding: 80px 24px;
	}

	.testimonials-heading {
		font-family: var(--font-display);
		font-size: clamp(42px, 6vw, 72px);
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 48px;
	}

	.testimonial-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.testimonial-card {
		background: var(--color-paper);
		border: 1px solid var(--color-border-mid);
	}

	.testimonial-header {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 26px 24px;
	}

	.testimonial-avatar {
		flex-shrink: 0;
	}

	.testimonial-avatar-inner {
		width: 60px;
		height: 60px;
		border-radius: 0 2px;
		padding: 1px;
	}

	.testimonial-avatar-placeholder {
		width: 100%;
		height: 100%;
		border-radius: 0 2px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--font-mono);
		font-size: 24px;
		color: #fff;
	}

	.testimonial-name {
		font-family: var(--font-mono);
		font-size: 14px;
		font-weight: 500;
		color: var(--color-ink);
	}

	.testimonial-pos {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--color-ink-dim);
		margin-top: 2px;
	}

	.testimonial-body {
		padding: 0 24px 26px;
	}

	.testimonial-text {
		font-family: var(--font-sans);
		font-size: 13px;
		line-height: 1.7;
		color: var(--color-ink-muted);
		margin: 0;
	}

	/* ─── FAQ ─── */
	.faq-section {
		background: var(--color-paper-warm);
		padding: 80px 24px;
	}

	.faq-heading {
		font-family: var(--font-display);
		font-size: clamp(36px, 5vw, 64px);
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 8px;
	}

	.faq-sub {
		font-family: var(--font-sans);
		font-size: 15px;
		color: var(--color-ink-muted);
		margin: 0 0 48px;
	}

	.faq-list {
		max-width: 800px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.faq-item {
		border-bottom: 1px solid var(--color-border);
	}

	.faq-question {
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 100%;
		padding: 20px 0;
		background: none;
		border: none;
		cursor: pointer;
		font-family: var(--font-mono);
		font-size: 14px;
		color: var(--color-ink);
		text-align: left;
		gap: 16px;
	}

	.faq-question:hover {
		color: var(--color-orange);
	}

	.faq-icon {
		font-family: var(--font-mono);
		font-size: 18px;
		color: var(--color-ink-dim);
		flex-shrink: 0;
	}

	.faq-answer {
		padding: 0 0 24px;
	}

	.faq-answer p {
		font-family: var(--font-sans);
		font-size: 14px;
		line-height: 1.7;
		color: var(--color-ink-muted);
		margin: 0;
		max-width: 680px;
	}

	/* ─── BLOG ─── */
	.blog-section {
		padding: 80px 24px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.blog-header {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		margin-bottom: 48px;
	}

	.blog-heading {
		font-family: var(--font-display);
		font-size: clamp(36px, 5vw, 64px);
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 8px 0 0;
	}

	.blog-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;
	}

	.blog-card {
		display: flex;
		flex-direction: column;
		text-decoration: none;
		border: 1px solid var(--color-border-mid);
		background: var(--color-paper-warm);
		transition: opacity 0.2s ease;
	}

	.blog-card:hover {
		opacity: 0.85;
	}

	.blog-card-image {
		height: 160px;
		overflow: hidden;
	}

	.blog-card-image-placeholder {
		width: 100%;
		height: 100%;
		background: var(--color-paper-dark);
	}

	.blog-card-body {
		padding: 20px;
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.blog-card-meta {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 8px;
	}

	.blog-card-category {
		font-family: var(--font-mono);
		font-size: 10px;
		color: var(--color-orange);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}

	.blog-card-date {
		font-family: var(--font-mono);
		font-size: 10px;
		color: var(--color-ink-dim);
	}

	.blog-card-title {
		font-family: var(--font-sans);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.4;
		color: var(--color-ink);
		margin: 0 0 8px;
	}

	.blog-card-author {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--color-ink-dim);
		margin: 0;
		margin-top: auto;
	}

	/* ─── FOOTER ─── */
	/* ─── CONSULT MODAL ─── */
	.modal-overlay {
		position: fixed;
		inset: 0;
		z-index: 100;
		background: rgba(14,14,14,0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
	}

	.modal-dialog {
		background: var(--color-paper-warm);
		border: 1px solid var(--color-border-mid);
		max-width: 560px;
		width: 100%;
		max-height: 90vh;
		overflow-y: auto;
		padding: 40px 36px;
		position: relative;
	}

	.modal-close {
		position: absolute;
		top: 12px;
		right: 16px;
		background: none;
		border: none;
		font-size: 28px;
		color: var(--color-ink-dim);
		cursor: pointer;
		line-height: 1;
		padding: 0;
	}

	.modal-title {
		font-family: var(--font-display);
		font-size: 42px;
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-ink);
		text-transform: uppercase;
		margin: 0 0 8px;
	}

	.modal-sub {
		font-family: var(--font-sans);
		font-size: 14px;
		color: var(--color-ink-muted);
		margin: 0 0 28px;
	}

	.modal-form {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.modal-field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.modal-label {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink-dim);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.modal-input {
		padding: 10px 14px;
		font-family: var(--font-sans);
		font-size: 14px;
		color: var(--color-ink);
		background: var(--color-paper);
		border: 1px solid var(--color-border-mid);
		outline: none;
	}

	.modal-input:focus {
		border-color: var(--color-orange);
	}

	.modal-textarea {
		padding: 10px 14px;
		font-family: var(--font-sans);
		font-size: 14px;
		color: var(--color-ink);
		background: var(--color-paper);
		border: 1px solid var(--color-border-mid);
		outline: none;
		resize: vertical;
	}

	.modal-textarea:focus {
		border-color: var(--color-orange);
	}

	.modal-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.modal-checkboxes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 8px;
	}

	.modal-checkbox {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink);
		cursor: pointer;
	}

	.modal-checkbox input {
		accent-color: var(--color-orange);
	}

	.modal-done {
		text-align: center;
		padding: 40px 20px;
	}

	.modal-done-title {
		font-family: var(--font-display);
		font-size: 48px;
		font-weight: 400;
		line-height: 0.9;
		color: var(--color-orange);
		text-transform: uppercase;
		margin: 0 0 16px;
	}

	.modal-done-text {
		font-family: var(--font-sans);
		font-size: 15px;
		color: var(--color-ink-muted);
		margin: 0 0 28px;
	}

	/* ─── FOOTER ─── */
	.page-footer {
		background: var(--color-orange-mid);
		padding: 60px 24px 30px;
		color: var(--color-ink);
	}

	.footer-grid {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr 1fr;
		gap: 40px;
		max-width: 1200px;
		margin: 0 auto;
	}

	.footer-brand {
		font-family: var(--font-display);
		font-size: 32px;
		color: var(--color-ink);
		text-transform: uppercase;
		margin-bottom: 12px;
	}

	.footer-desc {
		font-family: var(--font-sans);
		font-size: 13px;
		line-height: 1.6;
		color: var(--color-ink-muted);
		margin: 0;
		max-width: 280px;
	}

	.footer-col-title {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		margin-bottom: 16px;
		font-weight: 600;
	}

	.footer-link {
		display: block;
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink-muted);
		text-decoration: none;
		margin-bottom: 8px;
		transition: color 0.2s ease;
	}

	.footer-link:hover {
		color: var(--color-ink);
	}

	.footer-social {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.footer-social-link {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--color-ink-muted);
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.footer-social-link:hover {
		color: var(--color-ink);
	}

	.footer-bottom {
		max-width: 1200px;
		margin: 40px auto 0;
		padding-top: 20px;
		border-top: 1px solid rgba(14,14,14,0.15);
	}

	.footer-bottom p {
		font-family: var(--font-mono);
		font-size: 11px;
		color: var(--color-ink-muted);
		margin: 0;
	}

	/* ─── RESPONSIVE ─── */
	@media (max-width: 1024px) {
		.program-cards,
		.capital-grid,
		.portfolio-grid,
		.testimonial-grid,
		.blog-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.footer-grid {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (max-width: 768px) {
		.hero-section {
			min-height: 70vh;
			padding: 60px 20px 40px;
		}

		.hero-actions {
			flex-direction: column;
			align-items: center;
		}

		.programs-header {
			flex-direction: column;
			align-items: flex-start;
		}

		.blog-header {
			flex-direction: column;
			align-items: flex-start;
		}

		.modal-row {
			grid-template-columns: 1fr;
		}

		.modal-checkboxes {
			grid-template-columns: 1fr;
		}

		.modal-dialog {
			padding: 28px 20px;
		}
	}

	@media (max-width: 640px) {
		.program-cards,
		.capital-grid,
		.portfolio-grid,
		.testimonial-grid,
		.blog-grid {
			grid-template-columns: 1fr;
		}

		.footer-grid {
			grid-template-columns: 1fr;
		}

		.hero-title {
			font-size: clamp(48px, 12vw, 72px);
		}
	}
</style>
