"use strict";
const deviceMeta = document.querySelector('meta[name="viewport"]');
const guessImg = document.querySelector("#guess-img");
const overlayImage = document.querySelector("#overlay-img");
const questDiv = document.querySelector(".quest-div");
const banner = document.querySelector(".banner");
const bannerDiv = document.querySelector(".is-this-ai");
const overlay = document.querySelector("#overlay");
const overlayBg = document.querySelector("#overlay-bg");
const overlayContent = document.querySelector(".overlay-content");
const flipBoxInner = document.querySelector(".flip-box-inner");
const yesButton = document.querySelector("#yes-button");
const noButton = document.querySelector("#no-button");
const closeButton = document.querySelector("#close-button");
const SLEEP_TIME = 3_000;
void (async function () {
    if (yesButton === null ||
        noButton === null ||
        guessImg === null ||
        questDiv === null ||
        banner === null ||
        bannerDiv === null ||
        deviceMeta === null ||
        overlay === null ||
        overlayImage === null ||
        overlayContent === null ||
        overlayBg === null ||
        closeButton === null ||
        flipBoxInner == null) {
        document.body.innerText = "Some of the elements declared don't exist.";
    }
    else {
        guessImg.addEventListener("click", () => {
            overlayImage.classList.toggle("hide");
            overlay.classList.toggle("hide");
            overlayContent.addEventListener("wheel", event => {
                // INFO: in chrome, pinch event is wheel + ctrl key
                const { ctrlKey } = event;
                if (ctrlKey) {
                    event.preventDefault();
                    return;
                }
            });
            if (guessImg.classList.contains("guess-img-zoomin")) {
                // INFO:This will allow the zoomin image to expand the viewport
                // however, the wiggle room will be back and there's no way to fix it
                // imgur.com, e.g. also has this same wiggle room
                deviceMeta.setAttribute("content", "width=device-width, initial-scale=1");
            }
            else {
                deviceMeta.setAttribute("content", "width=device-width");
            }
        });
        closeButton.addEventListener("click", () => {
            overlayImage.classList.toggle("hide");
            overlayBg.classList.toggle("untouchable");
            overlay.classList.toggle("hide");
        });
        questDiv.addEventListener("wheel", event => {
            // INFO: in chrome, pinch event is wheel + ctrl key
            const { ctrlKey } = event;
            if (ctrlKey) {
                event.preventDefault();
                return;
            }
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
                banner.style.color = "white";
                banner.innerHTML = "this is AI";
                bannerDiv.style.backgroundColor = "rgb(175, 48, 41)";
                bannerDiv.style.borderColor = "rgb(209, 77, 65)";
                // toast.style.backgroundColor = "#EDEECF";
                // toast.style.borderColor = "rgb(135, 154, 57)";
                // toast.textContent = "You are right! This is AI generated 🎉 ";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
            else {
                banner.style.color = "white";
                banner.innerHTML = "not AI";
                bannerDiv.style.backgroundColor = "#3e5f9d";
                bannerDiv.style.borderColor = "#6c87b2";
                // toast.textContent = "Wrong, this is created by human, going back...";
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
                banner.style.color = "white";
                banner.innerHTML = "this is AI";
                bannerDiv.style.backgroundColor = "rgb(175, 48, 41)";
                bannerDiv.style.borderColor = "rgb(209, 77, 65)";
                // toast.style.backgroundColor = "#FFE1D5";
                // toast.style.borderColor = "rgb(209, 77, 65)";
                // toast.textContent = "Wrong, this is AI generated, going back...";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
            else {
                banner.style.color = "white";
                banner.innerHTML = "not AI";
                bannerDiv.style.backgroundColor = "#3e5f9d";
                bannerDiv.style.borderColor = "#6c87b2";
                // toast.style.backgroundColor = "#EDEECF";
                // toast.style.borderColor = "rgb(135, 154, 57)";
                // toast.textContent = "You are right, this is created by human 🎉 ";
                yesButton.disabled = true;
                noButton.disabled = true;
                await new Promise((r) => setTimeout(r, SLEEP_TIME));
                window.location.reload();
            }
        });
    }
})();
