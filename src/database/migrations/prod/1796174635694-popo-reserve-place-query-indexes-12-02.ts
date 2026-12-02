import { MigrationInterface, QueryRunner } from "typeorm";

export class PopoReservePlaceQueryIndexes12021796174635694 implements MigrationInterface {
    name = 'PopoReservePlaceQueryIndexes12021796174635694'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX \`IDX_reserve_place_date_start_time_status\` ON \`reserve_place\` (\`date\`, \`start_time\`, \`status\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_reserve_place_place_id_date\` ON \`reserve_place\` (\`place_id\`, \`date\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX \`FK_ccafe6dd7a565b48b180aaa89d0\` ON \`reserve_place\` (\`place_id\`)`);
        await queryRunner.query(`DROP INDEX \`IDX_reserve_place_place_id_date\` ON \`reserve_place\``);
        await queryRunner.query(`DROP INDEX \`IDX_reserve_place_date_start_time_status\` ON \`reserve_place\``);
    }

}
