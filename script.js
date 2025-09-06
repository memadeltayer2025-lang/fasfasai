document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const messagesDiv = document.getElementById('messages');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    const BOT_AVATAR = 'https://via.placeholder.com/40'; // استبدل برابط صورة الأب الروحي
    const USER_AVATAR = 'https://via.placeholder.com/40'; // استبدل برابط صورة المستخدم
    const API_KEY = "Hf_yCqWDlJSBRaRZpZEatpXZWyFfqBwIIBvwF"; // مفتاح Hugging Face
    const MODEL_ID = "gpt2"; // نموذج GPT-2 من Hugging Face

    // وظيفة لإضافة رسالة إلى واجهة المحادثة
    function addMessage(sender, text, avatar) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');

        const avatarImg = document.createElement('img');
        avatarImg.src = avatar;
        avatarImg.alt = sender === 'user' ? 'صورة المستخدم' : 'صورة الأب الروحي';
        avatarImg.classList.add('avatar');

        const textParagraph = document.createElement('p');
        textParagraph.textContent = text;

        if (sender === 'user') {
            messageElement.appendChild(textParagraph);
            messageElement.appendChild(avatarImg);
        } else {
            messageElement.appendChild(avatarImg);
            messageElement.appendChild(textParagraph);
        }

        messagesDiv.appendChild(messageElement);
        messagesDiv.scrollTop = messagesDiv.scrollHeight; // التمرير لأسفل تلقائيًا
    }

    // معالجة إرسال النموذج
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userText = userInput.value.trim();

        if (userText) {
            addMessage('user', userText, USER_AVATAR);
            userInput.value = ''; // مسح حقل الإدخال

            // استدعاء الذكاء الاصطناعي للحصول على الرد
            const botResponse = await getAIResponse(userText);
            addMessage('bot', botResponse, BOT_AVATAR);
        }
    });

    // معالجة أزرار الإجراءات السريعة
    quickActionBtns.forEach(button => {
        button.addEventListener('click', async () => {
            const actionText = button.dataset.action;
            addMessage('user', actionText, USER_AVATAR);

            // استدعاء الذكاء الاصطناعي بناءً على نص الزر
            const botResponse = await getAIResponse(actionText);
            addMessage('bot', botResponse, BOT_AVATAR);
        });
    });

    // دالة لاستدعاء Hugging Face Inference API
    async function getAIResponse(prompt) {
        try {
            const response = await fetch(
                `https://api-inference.huggingface.co/models/${MODEL_ID}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${API_KEY}` // استخدام Bearer Token
                    },
                    body: JSON.stringify({
                        inputs: prompt
                    })
                }
            );
            const data = await response.json();

            if (data && data[0] && data[0].generated_text) {
                // استخراج النص المولّد فقط
                let generatedText = data[0].generated_text.trim();
                // إزالة النص المدخل من الرد
                if (generatedText.startsWith(prompt)) {
                    generatedText = generatedText.substring(prompt.length).trim();
                }
                return generatedText;
            } else {
                console.error("لم يتم العثور على نص في استجابة Hugging Face:", data);
                return "آسف يا بني، لم أتمكن من الحصول على إجابة. هل يمكن أن تجرب سؤالاً آخر؟";
            }
        } catch (error) {
            console.error("خطأ في استدعاء Hugging Face API:", error);
            return "آسف يا بني، حدث خطأ أثناء محاولة جلب الإجابة. هل يمكن أن تجرب سؤالًا آخر؟";
        }
    }
});
