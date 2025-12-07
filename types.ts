
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export enum MessageSender {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system',
}

export interface UrlContextMetadataItem {
  retrievedUrl: string;
  urlRetrievalStatus: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: Date;
  isLoading?: boolean;
  urlContext?: UrlContextMetadataItem[];
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string; // Mime type
  data: string; // Base64 data (without prefix)
  size: number;
}

export type IntegrationId = 'gmail' | 'calendar' | 'slack' | 'notion' | 'github';

export interface KnowledgeGroup {
  id: string;
  name: string;
  urls: string[];
  videoUrls: string[];
  files: UploadedFile[];
  activeIntegrations: IntegrationId[];
}
