package main

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
)

type uploadMetaData struct {
	CHUNK_SIZE  int
	totalChunks int
}

func main() {
	app := fiber.New()
	app.Use(cors.New())
	minioClient, err := minio.New("localhost:9000", &minio.Options{
		Creds:  credentials.NewStaticV4("minioadmin", "minioadmin123", ""),
		Secure: false,
	})
	if err != nil {
		log.Fatalln(err)
	}
	app.Get("/", func(c *fiber.Ctx) error {
		return c.JSON("hello world")
	})
	app.Get("/ping", func(c *fiber.Ctx) error {
		return c.JSON("pong")
	})
	app.Post("/firstRequest", func(c *fiber.Ctx) error {
		var req uploadMetaData
		if err := c.BodyParser(&req); err != nil {
			return fmt.Errorf("firstRequest: error parsing body: %w", err)
		}

		// Generate presigned URL
		ctx := context.Background()
		presignedURL, err := minioClient.PresignedPutObject(
			ctx,
			"mybucket",     // bucket name
			"firstUpload",  // object name
			time.Minute*15, // expiry
		)
		if err != nil {
			return fmt.Errorf("firstRequest: error generating presigned URL: %w", err)
		}

		return c.JSON(fiber.Map{
			"presignedUrl": presignedURL.String(),
		})
	})

	log.Fatal(app.Listen(":3000"))
}
