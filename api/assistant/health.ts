import { handleAssistantHealth, type NodeHttpRequest, type NodeHttpResponse } from '../../server/assistant/chatHandler.ts';

export default function handler(req: NodeHttpRequest, res: NodeHttpResponse): void {
  handleAssistantHealth(req, res);
}
