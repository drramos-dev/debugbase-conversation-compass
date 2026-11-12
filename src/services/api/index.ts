import { API_BASE_URL, IS_DEMO } from "./config";
import { createDemoService } from "./demo-service";
import { createHttpService } from "./http-service";

export const chatService = IS_DEMO ? createDemoService() : createHttpService(API_BASE_URL);
