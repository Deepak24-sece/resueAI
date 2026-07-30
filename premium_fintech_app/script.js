// script.js – basic interactivity for premium fintech app

// Mobile menu toggle (if you add a burger icon later)
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// Simple fade‑in on scroll using IntersectionObserver (optional)
const observerOptions = {
  threshold: 0.1,
};
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

document.querySelectorAll('section').forEach(section => {
  observer.observe(section);
});

// Placeholder for future interactive components
console.log('Premium FinTech app loaded');
