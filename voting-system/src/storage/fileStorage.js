import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, '../../db.txt');

class FileStorage {
  constructor() {
    this.dbPath = DB_PATH;
    this.initializeDB();
  }

  async initializeDB() {
    try {
      await fs.access(this.dbPath);
    } catch {
      // 如果文件不存在，创建并写入空对象
      await fs.writeFile(this.dbPath, JSON.stringify({
        votes: {},
        lastId: 0
      }, null, 2));
    }
  }

  async readData() {
    try {
      const data = await fs.readFile(this.dbPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('读取数据失败:', error);
      return { votes: {}, lastId: 0 };
    }
  }

  async writeData(data) {
    try {
      await fs.writeFile(this.dbPath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error('写入数据失败:', error);
      return false;
    }
  }

  async saveVote(vote) {
    const data = await this.readData();
    data.votes[vote.id] = vote;
    data.lastId = vote.id;
    return await this.writeData(data);
  }

  async getVote(id) {
    const data = await this.readData();
    return data.votes[id] || null;
  }

  async getAllVotes() {
    const data = await this.readData();
    return data.votes;
  }

  async getNextId() {
    const data = await this.readData();
    return data.lastId + 1;
  }
}

export default new FileStorage();