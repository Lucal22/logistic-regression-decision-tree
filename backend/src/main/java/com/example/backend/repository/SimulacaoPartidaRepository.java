package com.example.backend.repository;

import com.example.backend.domain.models.SimulacaoPartida;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SimulacaoPartidaRepository extends JpaRepository<SimulacaoPartida, Long> {

    List<SimulacaoPartida> findAllByOrderByDataHoraSimulacaoDesc();
}