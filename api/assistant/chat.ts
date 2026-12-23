import { handleAssistantChat, type NodeHttpRequest, type NodeHttpResponse } from '../../server/assistant/chatHandler.ts';

export default async function handler(req: NodeHttpRequest, res: NodeHttpResponse): Promise<void> {
  await handleAssistantChat(req, res);
}
