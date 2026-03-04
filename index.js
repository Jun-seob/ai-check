import OpenAI from "openai";
import fs from "fs";
import readline from "readline";
import axios from "axios";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function getImageBase64(input) {
  // URL인 경우
  if (input.startsWith("http")) {
    const response = await axios.get(input, {
      responseType: "arraybuffer",
    });
    return Buffer.from(response.data).toString("base64");
  }
  // 로컬 파일인 경우
  else {
    return fs.readFileSync(input, { encoding: "base64" });
  }
}

rl.question("이미지 파일 경로 또는 URL을 입력하세요: ", async (input) => {
  try {
    const imageBase64 = await getImageBase64(input);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Answer Yes or No only. Does any face occupy 5% or more of this image?"
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`
              }
            }
          ]
        }
      ],
      max_tokens: 3
    });

    console.log("판별 결과:", response.choices[0].message.content.trim());
  } catch (err) {
    console.error("에러 발생:", err.message);
  } finally {
    rl.close();
  }
});