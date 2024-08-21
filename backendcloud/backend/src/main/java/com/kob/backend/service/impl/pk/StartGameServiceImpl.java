package com.kob.backend.service.impl.pk;


import com.kob.backend.consumer.WebSocketServer;
import com.kob.backend.service.pk.StartGameService;
import org.springframework.stereotype.Service;

@Service
public class StartGameServiceImpl implements StartGameService {
    @Override
    public String startGame(Integer player1Id, Integer player2Id) {
        System.out.println("start game: " + player1Id + " " + player2Id);
        WebSocketServer.startGame(player1Id, player2Id);
        return "start game success";
    }
}
