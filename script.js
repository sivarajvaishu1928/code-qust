const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const loadingScreen = document.getElementById("loading-screen");
const home = document.getElementById("home");

let progress = 0;

const loadingTimer = setInterval(() => {
	progress += 1;

	if (progressBar) {
		progressBar.style.width = progress + "%";
	}

	if (progressText) {
		progressText.textContent = progress + "%";
	}

	if (progress >= 100) {
		clearInterval(loadingTimer);

		setTimeout(() => {
			if (loadingScreen) {
				loadingScreen.style.opacity = "0";

				setTimeout(() => {
					loadingScreen.style.display = "none";
				}, 1000);
			}

			if (home) {
				home.style.display = "block";
			}
		}, 500);
	}
}, 30);
```css
.video-course {
    max-width: 900px;
    margin: 40px auto;
    padding: 25px;
    background: #171f3b;
    color: white;
    border-radius: 18px;
}

.video-course h2 {
    color: #c4b5fd;
    margin-bottom: 15px;
}

.video-course p {
    margin-bottom: 20px;
    line-height: 1.7;
}

.video-container {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    margin-bottom: 25px;
}

.video-container iframe {
    width: 100%;
    height: 100%;
    border: none;
    border-radius: 12px;
}

.video-course ul {
    padding-left: 25px;
    line-height: 2;
}
```

