package com.example.Styket.repository;

import com.example.Styket.entity.Zona;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ZonaRepository extends JpaRepository<Zona, Long> {

    List<Zona> findByEvento_Id(Long eventoId);
}
