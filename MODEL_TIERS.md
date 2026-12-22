# Task tiers

0 = economy, 1 = balanced, 2 = frontier. A balanced request accepts either 1 or 2. Each linked model row gives the provider evidence for its six judgments. Rate windows do not change capability.

|Model and evidence|Chat|Extraction|Summary|Code|RAG|Agents|Interpretation|
|---|---|---|---|---|---|---|---|
|[GPT-6.3 Astra](https://developers.openai.com/api/docs/models/)|2|2|2|2|2|2|Complex reasoning at a high output price.|
|[GPT-6.2 Sol](https://developers.openai.com/api/docs/models/)|2|2|2|2|2|2|Strong generalist. Test long tool chains.|
|[GPT-6.1 Terra](https://developers.openai.com/api/docs/models/)|1|1|1|1|1|1|General tasks. Check difficult reasoning.|
|[GPT-6 Luna](https://developers.openai.com/api/docs/models/)|0|1|0|0|0|0|Short, structured work. Verify edge cases.|
|[Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing)|2|2|2|2|2|2|Long reasoning chains at a premium.|
|[Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/pricing)|2|2|2|2|2|2|Long coding tasks. Watch generated tokens.|
|[Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/pricing)|1|2|1|2|1|1|Coding and extraction. Check autonomous runs.|
|[Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing)|0|1|0|0|0|0|Fast extraction. Validate unusual labels.|
|[Gemini Carbon](https://aistudio.google.com/docs/choosing-a-model)|2|2|2|2|2|2|Complex workflows. Include thinking tokens.|
|[Gemini Neon](https://aistudio.google.com/docs/choosing-a-model)|2|2|2|2|1|2|Reasoning and code. Check citation recall.|
|[Gemini Helium](https://aistudio.google.com/docs/choosing-a-model)|1|2|1|1|1|1|General chat. Check multi-hop answers.|
|[Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/choosing-a-model)|0|1|0|0|0|0|High-volume labeling. Validate tool calls.|
|[DeepSeek V4 Pro · peak](https://api-docs.deepseek.com/)|1|2|1|1|1|1|Reasoning model. Rate depends on UTC schedule.|
|[DeepSeek Flash · peak](https://api-docs.deepseek.com/)|1|1|1|0|1|0|Fast chat. Rate depends on UTC schedule.|
|[DeepSeek V4 Pro · off-peak](https://api-docs.deepseek.com/)|1|2|1|1|1|1|Reasoning model. Rate depends on UTC schedule.|
|[DeepSeek Flash · off-peak](https://api-docs.deepseek.com/)|1|1|1|0|1|0|Fast chat. Rate depends on UTC schedule.|
|[Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0)|1|2|1|2|1|2|Agentic coding. Validate domain language.|
|[Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03)|1|1|1|1|1|0|Compact generalist. Check tool sequences.|
|[Ministral 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12)|0|0|0|0|0|0|Low output cost. Test accuracy on ambiguous inputs.|
|[GPT-OSS 120B](https://console.groq.com/docs/models)|1|1|1|1|1|1|Open weights. Check reasoning token usage.|
|[Qwen 3.8 27B](https://console.groq.com/docs/models)|1|1|1|1|1|0|Preview model. Availability may change.|
|[GPT-OSS 20B](https://console.groq.com/docs/models)|0|1|0|0|0|0|Compact open weights. Test complex requests.|

## How to interpret these judgments

The sources describe intended uses and relative positioning. The numerical ranks are editorial estimates, with no claim of measured task parity. Frontier here means a candidate for demanding work in that column. We prioritize explicit coding and long-horizon positioning for code and agents. Compact models explicitly aimed at structured labels can earn a balanced extraction score while remaining economy for synthesis. General models get a balanced prior for chat and summaries. RAG requires both recall and grounding, so a coding strength alone earns no promotion there. Groq's hosting catalog is weaker evidence of accuracy than a benchmark. DeepSeek placement is also provisional. Prefer a conservative rank when uncertain.

Before migration, sample at least 100 representative requests, stratify by difficulty and compare blinded responses. Check exact schema validity for extraction, unsupported statements for summaries and RAG, passing tests for code and successful completion within a step budget for agents. Require the owner to define the tolerance for regression. A frontier floor blocks routing. Balanced routing assumes easy cases can independently pass an economy model evaluation. No recommendation automatically changes production traffic.
