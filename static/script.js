"use strict";
const guessImg = document.querySelector("#guess-img");
const questDiv = document.querySelector(".quest-content");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const overlay = document.querySelector("#overlay");
const banner = document.querySelector(".is-this-ai b");
const progress = document.querySelector(".progress-bar");
const SLEEP_TIME = 3_000;
void (async function main() {
    if (yesButton == null ||
        noButton == null ||
        guessImg == null ||
        overlay == null ||
        questDiv == null ||
        banner == null ||
        progress == null) {
        document.body.innerText = "Some of the elements declared don't exist.";
    }
    else {
        // const sessRes = await fetch("http://localhost:4321");
        // if (!sessRes.ok) {
        //   throw new Error(`Response status: ${sessRes.status}`);
        // }
        // const sess: Session = await sessRes.json();
        // console.log(sess);
        // let progressBarWidth = sess.data.id / sess.totalImage;
        // progress.style.width = progressBarWidth.toString();
        guessImg.addEventListener("click", () => {
            guessImg.classList.toggle("guess-img-zoomin");
            guessImg.classList.toggle("guess-img-zoomout");
        });
        yesButton.addEventListener("click", async () => {
            const answerUrl = "http://localhost:4321/answer"; // Dev
            // const answerUrl = "https://xreality.space:4322/answer"; // Prod
            const res = await fetch(answerUrl, {
                method: "POST",
                credentials: "include",
                body: JSON.stringify({ isThisAI: true }),
            });
            if (!res.ok) {
                throw new Error(`Response status: ${res.status}`);
            }
            const image = await res.json();
            if (image.isThisAI == true) {
                banner.style.color = "rgb(190, 201, 126)";
                banner.textContent = "🎉 You are right! This image is AI generated.";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
            else {
                banner.style.color = "rgb(248, 154, 138)";
                banner.textContent =
                    "Wrong, this image is created by human, going back...";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
        });
        noButton.addEventListener("click", async () => {
            const answerUrl = "http://localhost:4321/answer"; // Dev
            // const answerUrl = "https://xreality.space:4322/answer"; // Prod
            const res = await fetch(answerUrl, {
                method: "POST",
                credentials: "include",
                body: JSON.stringify({ isThisAI: false }),
            });
            if (!res.ok) {
                throw new Error(`Response status: ${res.status}`);
            }
            const image = await res.json();
            if (image.isThisAI == true) {
                banner.style.color = "rgb(248, 154, 138)";
                banner.textContent = "Wrong, this image is AI generated, going back...";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
            else {
                banner.style.color = "rgb(190, 201, 126)";
                banner.textContent =
                    "🎉 You are right, this image is created by human.";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
        });
    }
})();
