package session

import (
	"encoding/json"
	"log"
	"os"
)

type MediaToGuess struct {
	ImageToGuess
	VideoToGuess
	GifToGuess
}

type ImageToGuess struct {
	ID         int
	IsThisAI   bool
	Difficulty int // 1 --easiest, to 5 --hardest
	Credit     string
}

type VideoToGuess struct {
	ID         int
	IsThisAI   bool
	Difficulty int // 1 --easiest, to 5 --hardest
	Credit     string
}

type GifToGuess struct {
	ID         int
	IsThisAI   bool
	Difficulty int // 1 --easiest, to 5 --hardest
	Credit     string
}

func initImage() *ImageToGuess {
	return &ImageToGuess{
		ID: 1,
	}
}

func (i *ImageToGuess) getAnswerFromJSON() *ImageToGuess {
	imageData := lookUpAnswerFromFile()
	i.IsThisAI = imageData[i.ID-1].IsThisAI // using traditional index meaning it will start with 0

	return i
}

func lookUpAnswerFromFile() []ImageToGuess {
	data, err := os.ReadFile("./dynamic/answer.json")
	if err != nil {
		log.Fatal("Reading from answer json failed!", err)
	}

	var imageData []ImageToGuess

	err = json.Unmarshal(data, &imageData)
	if err != nil {
		log.Fatal(err)
	}

	return imageData
}
