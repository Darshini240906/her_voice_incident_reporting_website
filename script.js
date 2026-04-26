const track = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.slide');
let index = 0;

function moveSlide() {
    track.style.transform = `translateX(-${index * 100}%)`;
}

document.querySelector('.next').addEventListener('click', () => {
    index = (index + 1) % slides.length;
    moveSlide();
});

document.querySelector('.prev').addEventListener('click', () => {
    index = (index - 1 + slides.length) % slides.length;
    moveSlide();
});

    // Auto slide
setInterval(() => {
    index = (index + 1) % slides.length;
    moveSlide();
}, 6000);

function goToReport() {
        window.location.href = "report.html";
    }