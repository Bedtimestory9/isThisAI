const guessImg = document.querySelector<HTMLImageElement>("#guess-img");
const questDiv = document.querySelector<HTMLDivElement>(".quest-content");
const yesButton = document.querySelector<HTMLButtonElement>("#yes-button");
const noButton = document.querySelector<HTMLButtonElement>("#no-button");
const flipBoxBack = document.querySelector<HTMLDivElement>(".flip-box-back");
const flipBoxInner = document.querySelector<HTMLDivElement>(".flip-box-inner");

// NOTE: Image click eventListener is writtein in `index.html`
// It seems to have to be this way for go template to pass data

type Answer = {
  ID: string;
  IsThisAI: boolean;
};

if (
  yesButton == null ||
  noButton == null ||
  flipBoxInner == null ||
  flipBoxBack == null
) {
  throw new Error(`Some or all of the elements inside quest-div don't exist!`);
} else {
  yesButton.addEventListener("click", async () => {
    const answerUrl = "https://xreality.space/answer";
    const res = await fetch(answerUrl);
    if (!res.ok) {
      throw new Error(`Response status: ${res.status}`);
    }
    const answer: Answer = await res.json();
    if (answer.IsThisAI == true) {
      flipBoxBack.style.cssText = "background-color: rgb(190, 201, 126);";
      flipBoxBack.append("🎉 You are right! This image is AI generated.");

      flipBoxInner.style.cssText = "transform: rotateY(180deg);";

      yesButton.disabled = true;
      noButton.disabled = true;
      await new Promise((r) => setTimeout(r, 3000));
      window.location.reload();
    } else {
      flipBoxBack.style.cssText = "background-color: rgb(248, 154, 138) ;";
      flipBoxBack.append("No, this image is created by human.");

      flipBoxInner.style.cssText = "transform: rotateY(180deg);";

      yesButton.disabled = true;
      noButton.disabled = true;
      await new Promise((r) => setTimeout(r, 3000));
      window.location.reload();
    }
  });

  noButton.addEventListener("click", async () => {
    const answerUrl = "https://xreality.space/answer";
    const res = await fetch(answerUrl);
    if (!res.ok) {
      throw new Error(`Response status: ${res.status}`);
    }
    const answer: Answer = await res.json();
    if (answer.IsThisAI == true) {
      flipBoxBack.style.cssText = "background-color: rgb(248, 154, 138) ;";
      flipBoxBack.append("Yes, this image is AI generated.");

      flipBoxInner.style.cssText = "transform: rotateY(180deg);";

      yesButton.disabled = true;
      noButton.disabled = true;
      await new Promise((r) => setTimeout(r, 3000));
      window.location.reload();
    } else {
      flipBoxBack.style.cssText = "background-color: rgb(190, 201, 126);";
      flipBoxBack.append("🎉 You are right, this image is created by human.");

      flipBoxInner.style.cssText = "transform: rotateY(180deg);";

      yesButton.disabled = true;
      noButton.disabled = true;
      await new Promise((r) => setTimeout(r, 3000));
      window.location.reload();
    }
  });
}
