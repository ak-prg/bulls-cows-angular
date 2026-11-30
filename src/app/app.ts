import { Component } from '@angular/core';
import { Header } from './components/header/header';
import { GameBoard } from './components/game-board/game-board';
import { Footer } from './components/footer/footer';
import { RecordsModal } from './components/records-modal/records-modal';
import { SettingsModal } from './components/settings-modal/settings-modal';

@Component({
  imports: [Header, GameBoard, Footer, RecordsModal, SettingsModal],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
