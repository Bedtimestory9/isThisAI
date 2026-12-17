const guessImg = document.querySelector<HTMLImageElement>("#guess-img");
const questDiv = document.querySelector<HTMLDivElement>(".quest-content");
const yesButton = document.querySelector<HTMLButtonElement>("#yes-button");
const noButton = document.querySelector<HTMLButtonElement>("#no-button");
const overlay = document.querySelector<HTMLDivElement>("#overlay");
const banner = document.querySelector<HTMLDivElement>(".is-this-ai b");
type Image = {
  id: number;
  isThisAI: boolean;
};

const SLEEP_TIME = 3_000;

void (async function () {
  if (
    yesButton == null ||
    noButton == null ||
    guessImg == null ||
    overlay == null ||
    questDiv == null ||
    banner == null
  ) {
    document.body.innerText = "Some of the elements declared don't exist.";
  } else {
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
      const image: Image = await res.json();
      if (image.isThisAI == true) {
        banner.style.color = "rgb(190, 201, 126)";
        banner.textContent = "🎉 You are right! This image is AI generated.";
        yesButton.disabled = true;
        noButton.disabled = true;
        await new Promise((r) => setTimeout(r, SLEEP_TIME));
        window.location.reload();
      } else {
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
      const image: Image = await res.json();
      if (image.isThisAI == true) {
        banner.style.color = "rgb(248, 154, 138)";
        banner.textContent = "Wrong, this image is AI generated, going back...";
        yesButton.disabled = true;
        noButton.disabled = true;
        await new Promise((r) => setTimeout(r, SLEEP_TIME));
        window.location.reload();
      } else {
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
