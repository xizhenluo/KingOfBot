package com.kob.backend.controller.pk;

import com.kob.backend.service.pk.StartGameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Objects;

@RestController
public class StartGameController {
    @Autowired
    private StartGameService startGameService;

    @PostMapping("/pk/startgame/")
    public String startGame(@RequestParam MultiValueMap<String, String> data) {
        Integer player1Id = Integer.parseInt(Objects.requireNonNull(data.getFirst("player1Id")));
        Integer player2Id = Integer.parseInt(Objects.requireNonNull(data.getFirst("player2Id")));
        return startGameService.startGame(player1Id, player2Id);
    }
}
