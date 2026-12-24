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
	// TODO: Make the ID as the in memory index for the container,
	// rather than having a overall index in sessiona
	// this case I don't have to change the code
	ID         int  `json:"id"`
	IsThisAI   bool `json:"isThisAI"`
	Difficulty int  // 1 --easiest, to 5 --hardest
	Credit     string
	Alt        string
}

type VideoToGuess struct {
	ID         int
	IsThisAI   bool
	Difficulty int
	Credit     string
}

type GifToGuess struct {
	ID         int
	IsThisAI   bool
	Difficulty int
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
